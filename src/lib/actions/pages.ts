"use server";

import { eq } from "drizzle-orm";

import { requirePermission } from "@/lib/auth-guards";
import type { PageContent } from "@/lib/types";
import { db } from "@/db";
import { pages } from "@/db/schema";

/** Проверяет, что страница существует (доступ к контенту — по роли). */
async function assertPageExists(pageId: string) {
  const page = await db.query.pages.findFirst({ where: eq(pages.id, pageId) });
  if (!page) throw new Error("Страница не найдена.");
  return page;
}

/**
 * Сохранение рабочего (черновик) дерева блоков страницы в JSONB.
 * Право content:edit (редактор и админ). Публикация — отдельным действием (Этап 7).
 */
export async function savePageContent(pageId: string, content: PageContent) {
  await requirePermission("content:edit");
  await assertPageExists(pageId);

  await db
    .update(pages)
    .set({ content, status: "draft", updatedAt: new Date() })
    .where(eq(pages.id, pageId));

  return { ok: true as const };
}
