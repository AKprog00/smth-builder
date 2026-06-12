"use server";

import { randomUUID } from "node:crypto";

import { and, eq } from "drizzle-orm";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { z } from "zod";

import { requirePermission } from "@/lib/auth-guards";
import { can } from "@/lib/rbac";
import { DEFAULT_SITE_DESIGN, EMPTY_PAGE_CONTENT } from "@/lib/types";
import { db } from "@/db";
import { pages, sites, type UserRole } from "@/db/schema";

/** Простейший слаг для поддомена; пустой результат заменяем на "site". */
function slugify(name: string) {
  const base = name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 24);
  return base || "site";
}

const createSiteSchema = z.object({
  name: z.string().trim().min(1, "Укажите название").max(120),
});

/**
 * Создание сайта (ТЗ §7.2 — действие админа). Сразу заводит главную страницу
 * с пустым деревом блоков и редиректит в редактор.
 */
export async function createSite(_prev: { error?: string } | undefined, formData: FormData) {
  const user = await requirePermission("schema:manage");

  const parsed = createSiteSchema.safeParse({ name: formData.get("name") });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Проверьте поля." };
  }

  // Гарантируем уникальный поддомен.
  const subdomain = `${slugify(parsed.data.name)}-${randomUUID().slice(0, 6)}`;

  const [site] = await db
    .insert(sites)
    .values({
      ownerId: user.id,
      name: parsed.data.name,
      subdomain,
      design: DEFAULT_SITE_DESIGN,
    })
    .returning({ id: sites.id });

  await db.insert(pages).values({
    siteId: site.id,
    title: "Главная",
    path: "/",
    content: EMPTY_PAGE_CONTENT,
  });

  revalidatePath("/dashboard");
  redirect(`/editor/${site.id}`);
}

/**
 * Список сайтов для дашборда. MVP: все роли видят все сайты (нет таблицы
 * участников — это roadmap). Действия с сайтами ограничены правами роли:
 * viewer видит список только для предпросмотра.
 */
export async function listSites(role: UserRole) {
  if (!can(role, "site:preview")) return [];
  return db.query.sites.findMany({
    orderBy: (s, { desc }) => desc(s.createdAt),
  });
}

/** Сайт по id. */
export async function getSiteById(siteId: string) {
  return db.query.sites.findFirst({ where: eq(sites.id, siteId) });
}

/** Главная страница сайта. */
export async function getHomePage(siteId: string) {
  return db.query.pages.findFirst({
    where: and(eq(pages.siteId, siteId), eq(pages.path, "/")),
  });
}

/**
 * Опубликованный сайт по поддомену + опубликованный снимок главной.
 * Используется публичным рендером. Возвращает null, если не опубликован.
 */
export async function getPublishedSiteBySubdomain(subdomain: string) {
  const site = await db.query.sites.findFirst({
    where: and(eq(sites.subdomain, subdomain), eq(sites.status, "published")),
  });
  if (!site) return null;

  const home = await db.query.pages.findFirst({
    where: and(eq(pages.siteId, site.id), eq(pages.path, "/")),
  });
  if (!home?.publishedContent) return null;

  return { site, content: home.publishedContent };
}
