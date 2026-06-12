import type { Config } from "@measured/puck";
import type { ReactNode } from "react";

import { footerBlock } from "./footer";
import { galleryBlock } from "./gallery";
import { heroBlock } from "./hero";
import { textBlock } from "./text";
import { CATEGORY_LABELS, type BlockCategory, type BlockDefinition } from "./types";

/**
 * Реестр блоков. Чтобы добавить новый блок — импортируйте его определение
 * и добавьте в этот массив. Ядро редактора/рендера менять не нужно (ТЗ §9).
 */
export const blocks: BlockDefinition[] = [
  heroBlock,
  textBlock,
  galleryBlock,
  footerBlock,
];

function buildCategories() {
  const categories: Partial<
    Record<BlockCategory, { title: string; components: string[] }>
  > = {};
  for (const block of blocks) {
    const cat = (categories[block.category] ??= {
      title: CATEGORY_LABELS[block.category],
      components: [],
    });
    cat.components.push(block.type);
  }
  return categories;
}

/** Карта тип блока → презентационный компонент (для публичного рендера). */
export const blockViews = Object.fromEntries(
  blocks.map((b) => [b.type, b.view]),
);

/** Единая конфигурация Puck — общая для редактора и рендера. */
export const puckConfig: Config = {
  components: Object.fromEntries(blocks.map((b) => [b.type, b.config])),
  categories: buildCategories(),
  root: {
    render: ({ children }: { children?: ReactNode }) => (
      <div className="min-h-full bg-background text-foreground">{children}</div>
    ),
  },
};
