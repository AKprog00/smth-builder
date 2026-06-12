import "server-only";

import { randomUUID } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";

/**
 * Абстракция объектного хранилища с двумя драйверами:
 *  - **s3** — любой S3-совместимый сторадж (Cloudflare R2 / Supabase Storage),
 *    включается, когда заданы все переменные `STORAGE_*`. Единственный пригодный
 *    для serverless-прода (Vercel/Cloudflare Pages — ФС эфемерна).
 *  - **local** — запись в `public/uploads/…` (дефолт). Работает в dev и при
 *    самохостинге на обычном сервере/VPS, где ФС персистентна.
 *
 * Формат хранения в блоках/профиле — обычная строка-URL, поэтому переключение
 * драйвера не меняет данные страниц.
 */

const ENDPOINT = process.env.STORAGE_ENDPOINT;
const BUCKET = process.env.STORAGE_BUCKET;
const ACCESS_KEY = process.env.STORAGE_ACCESS_KEY_ID;
const SECRET = process.env.STORAGE_SECRET_ACCESS_KEY;
const PUBLIC_URL = process.env.STORAGE_PUBLIC_URL;

/** Включён ли S3-драйвер (заданы все обязательные переменные). */
export const usingS3 = Boolean(
  ENDPOINT && BUCKET && ACCESS_KEY && SECRET && PUBLIC_URL,
);

/** Разрешённые типы и их расширения. SVG намеренно исключён (stored-XSS на поддоменах). */
const MIME_EXT: Record<string, string> = {
  "image/png": "png",
  "image/jpeg": "jpg",
  "image/webp": "webp",
  "image/gif": "gif",
  "image/avif": "avif",
};

export const ALLOWED_MIME = Object.keys(MIME_EXT);
export const MAX_SIZE = 5 * 1024 * 1024; // 5 МБ

/** Уникальный ключ объекта вида `<prefix>/<uuid>.<ext>`. */
export function makeKey(prefix: string, mime: string): string {
  const ext = MIME_EXT[mime] ?? "bin";
  return `${prefix}/${randomUUID()}.${ext}`;
}

/** Проверяет загруженный файл; возвращает текст ошибки и HTTP-код либо null. */
export function validateImage(
  file: unknown,
): { error: string; status: number } | null {
  if (!(file instanceof File)) {
    return { error: "Файл не передан.", status: 400 };
  }
  if (!ALLOWED_MIME.includes(file.type)) {
    return { error: "Поддерживаются PNG, JPEG, WebP, GIF, AVIF.", status: 415 };
  }
  if (file.size > MAX_SIZE) {
    return { error: "Файл больше 5 МБ.", status: 413 };
  }
  return null;
}

export type PutResult = { url: string; key: string };

/** Кладёт объект в активный сторадж и возвращает публичный URL. */
export async function putObject(
  key: string,
  body: Buffer,
  contentType: string,
): Promise<PutResult> {
  return usingS3 ? putS3(key, body, contentType) : putLocal(key, body);
}

async function putLocal(key: string, body: Buffer): Promise<PutResult> {
  const full = path.join(process.cwd(), "public", "uploads", key);
  await mkdir(path.dirname(full), { recursive: true });
  await writeFile(full, body);
  return { url: `/uploads/${key}`, key };
}

async function putS3(
  key: string,
  body: Buffer,
  contentType: string,
): Promise<PutResult> {
  // Динамический импорт: SDK грузится только когда S3 реально настроен.
  const { S3Client, PutObjectCommand } = await import("@aws-sdk/client-s3");
  const client = new S3Client({
    region: process.env.STORAGE_REGION ?? "auto",
    endpoint: ENDPOINT,
    credentials: { accessKeyId: ACCESS_KEY!, secretAccessKey: SECRET! },
    forcePathStyle: true,
  });
  await client.send(
    new PutObjectCommand({
      Bucket: BUCKET,
      Key: key,
      Body: body,
      ContentType: contentType,
    }),
  );
  return { url: `${PUBLIC_URL!.replace(/\/$/, "")}/${key}`, key };
}
