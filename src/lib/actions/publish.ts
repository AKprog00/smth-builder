"use server";

import { and, eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";

import { requirePermission } from "@/lib/auth-guards";
import { db } from "@/db";
import { pages, sites } from "@/db/schema";

/**
 * Публикация сайта (ТЗ §7.6): фиксируем снимок главной страницы
 * (content → publishedContent) и помечаем сайт и страницу как published.
 * Право site:publish — только админ.
 */
export async function publishSite(siteId: string) {
  await requirePermission("site:publish");

  const site = await db.query.sites.findFirst({ where: eq(sites.id, siteId) });
  if (!site) throw new Error("Сайт не найден.");
  const home = await db.query.pages.findFirst({
    where: and(eq(pages.siteId, siteId), eq(pages.path, "/")),
  });
  if (!home) throw new Error("Главная страница не найдена.");

  await db
    .update(pages)
    .set({
      publishedContent: home.content,
      status: "published",
      publishedAt: new Date(),
      updatedAt: new Date(),
    })
    .where(eq(pages.id, home.id));

  await db
    .update(sites)
    .set({ status: "published", updatedAt: new Date() })
    .where(eq(sites.id, siteId));

  revalidatePath("/dashboard");
  revalidatePath(`/s/${site.subdomain}`);
  return { ok: true as const };
}

/** Снятие с публикации: сайт и страница возвращаются в черновик. */
export async function unpublishSite(siteId: string) {
  await requirePermission("site:publish");

  const site = await db.query.sites.findFirst({ where: eq(sites.id, siteId) });
  if (!site) throw new Error("Сайт не найден.");

  await db
    .update(sites)
    .set({ status: "draft", updatedAt: new Date() })
    .where(eq(sites.id, siteId));
  await db
    .update(pages)
    .set({ status: "draft", updatedAt: new Date() })
    .where(and(eq(pages.siteId, siteId), eq(pages.path, "/")));

  revalidatePath("/dashboard");
  revalidatePath(`/s/${site.subdomain}`);
  return { ok: true as const };
}
