import { NextResponse } from "next/server";

import { getCurrentUser } from "@/lib/auth-guards";
import { makeKey, putObject, validateImage } from "@/lib/storage";

/**
 * Загрузка аватара текущего пользователя. Возвращает URL — сохранение в профиль
 * делает экшен updateProfile (поле image). В таблицу media не пишем: аватар —
 * ассет пользователя, а не сайта (media.siteId обязателен).
 */
export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Требуется вход." }, { status: 401 });
  }

  const form = await req.formData().catch(() => null);
  const file = form?.get("file");
  const invalid = validateImage(file);
  if (invalid) {
    return NextResponse.json({ error: invalid.error }, { status: invalid.status });
  }
  const image = file as File;

  const buffer = Buffer.from(await image.arrayBuffer());
  const key = makeKey(`users/${user.id}`, image.type);
  const { url } = await putObject(key, buffer, image.type);

  return NextResponse.json({ ok: true, url });
}
