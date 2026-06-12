"use server";

import { eq } from "drizzle-orm";

import { requirePermission } from "@/lib/auth-guards";
import { can } from "@/lib/rbac";
import type { PageContent } from "@/lib/types";
import { db } from "@/db";
import { pages } from "@/db/schema";

/** Проверяет, что страница существует. Возвращает запись. */
async function getPageOrThrow(pageId: string) {
  const page = await db.query.pages.findFirst({ where: eq(pages.id, pageId) });
  if (!page) throw new Error("Страница не найдена.");
  return page;
}

/** «Скелет» структуры страницы: упорядоченные пары тип:id (включая зоны). */
function structureSignature(content: PageContent): string {
  const top = (content.content ?? []).map((n) => `${n.type}#${n.props?.id ?? ""}`);
  const zones = Object.entries(content.zones ?? {})
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([zone, nodes]) => `${zone}:[${nodes.map((n) => `${n.type}#${n.props?.id ?? ""}`).join(",")}]`);
  return JSON.stringify({ top, zones });
}

/**
 * Сохранение рабочего (черновик) дерева блоков в JSONB.
 * - content:edit (редактор и админ) — правка содержимого блоков.
 * - schema:manage (только админ) — изменение схематики (набор/порядок блоков).
 * Редактор без права schema:manage НЕ может менять структуру: проверяем, что
 * набор и порядок блоков не изменились (ТЗ §3 — защита на сервере, не только UI).
 */
export async function savePageContent(pageId: string, content: PageContent) {
  const user = await requirePermission("content:edit");
  const page = await getPageOrThrow(pageId);

  if (!can(user.role, "schema:manage")) {
    const current = page.content as PageContent;
    if (structureSignature(current) !== structureSignature(content)) {
      throw new Error(
        "Недостаточно прав: изменение схематики сайта доступно только администратору.",
      );
    }
  }

  await db
    .update(pages)
    .set({ content, status: "draft", updatedAt: new Date() })
    .where(eq(pages.id, pageId));

  return { ok: true as const };
}
