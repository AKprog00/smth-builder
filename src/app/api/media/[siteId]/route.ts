import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";

import { db } from "@/db";
import { media, sites } from "@/db/schema";
import { getCurrentUser } from "@/lib/auth-guards";
import { can } from "@/lib/rbac";
import { makeKey, putObject, validateImage } from "@/lib/storage";

/** Загрузка изображения для блоков сайта. Право content:edit (ТЗ §3). */
export async function POST(
  req: Request,
  { params }: { params: Promise<{ siteId: string }> },
) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Требуется вход." }, { status: 401 });
  }
  if (!can(user.role, "content:edit")) {
    return NextResponse.json({ error: "Недостаточно прав." }, { status: 403 });
  }

  const { siteId } = await params;
  const site = await db.query.sites.findFirst({
    where: eq(sites.id, siteId),
    columns: { id: true },
  });
  if (!site) {
    return NextResponse.json({ error: "Сайт не найден." }, { status: 404 });
  }

  const form = await req.formData().catch(() => null);
  const file = form?.get("file");
  const invalid = validateImage(file);
  if (invalid) {
    return NextResponse.json({ error: invalid.error }, { status: invalid.status });
  }
  const image = file as File;

  const buffer = Buffer.from(await image.arrayBuffer());
  const key = makeKey(`sites/${siteId}`, image.type);
  const { url } = await putObject(key, buffer, image.type);

  const [row] = await db
    .insert(media)
    .values({
      siteId,
      url,
      storageKey: key,
      filename: image.name.slice(0, 255) || "image",
      mimeType: image.type,
      size: image.size,
    })
    .returning({ id: media.id });

  return NextResponse.json({ ok: true, url, id: row.id });
}
