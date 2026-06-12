"use server";

import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { z } from "zod";

import { requirePermission } from "@/lib/auth-guards";
import type { SiteDesign } from "@/lib/types";
import { db } from "@/db";
import { sites } from "@/db/schema";

const designSchema = z.object({
  theme: z.enum(["light", "dark", "ocean", "sunset", "forest", "violet"]),
  stylePreset: z.enum(["strict", "soft", "minimal"]),
  customColors: z
    .object({
      primary: z.string().trim().max(64).optional(),
      accent: z.string().trim().max(64).optional(),
    })
    .optional(),
});

/**
 * Сохранение настроек дизайна сайта (тема + стилистика + кастомная палитра).
 * Право design:manage — только админ (ТЗ §3: редактор дизайн не меняет).
 */
export async function updateSiteDesign(siteId: string, design: SiteDesign) {
  await requirePermission("design:manage");

  const parsed = designSchema.safeParse(design);
  if (!parsed.success) {
    return { error: "Некорректные настройки дизайна." };
  }

  // Чистим пустые кастомные цвета.
  const custom = parsed.data.customColors;
  const cleaned: SiteDesign = {
    theme: parsed.data.theme,
    stylePreset: parsed.data.stylePreset,
    ...(custom?.primary || custom?.accent
      ? {
          customColors: {
            ...(custom.primary ? { primary: custom.primary } : {}),
            ...(custom.accent ? { accent: custom.accent } : {}),
          },
        }
      : {}),
  };

  await db
    .update(sites)
    .set({ design: cleaned, updatedAt: new Date() })
    .where(eq(sites.id, siteId));

  revalidatePath(`/dashboard/sites/${siteId}/design`);
  revalidatePath(`/editor/${siteId}`);
  return { ok: true as const };
}
