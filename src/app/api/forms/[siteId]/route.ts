import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { z } from "zod";

import { db } from "@/db";
import { leads, sites } from "@/db/schema";

const leadSchema = z.object({
  name: z.string().trim().min(1).max(200),
  email: z.string().email().max(200),
  message: z.string().trim().min(1).max(5000),
});

/** Приём заявки из блока формы (публичный эндпоинт). */
export async function POST(
  req: Request,
  { params }: { params: Promise<{ siteId: string }> },
) {
  const { siteId } = await params;

  const parsed = leadSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "Проверьте поля формы." }, { status: 400 });
  }

  // Принимаем заявки только для существующего сайта.
  const site = await db.query.sites.findFirst({
    where: eq(sites.id, siteId),
    columns: { id: true },
  });
  if (!site) {
    return NextResponse.json({ error: "Сайт не найден." }, { status: 404 });
  }

  await db.insert(leads).values({ siteId, ...parsed.data });
  return NextResponse.json({ ok: true });
}
