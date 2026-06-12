import type { ComponentConfig } from "@measured/puck";
import type { ComponentType } from "react";

/**
 * Единый контракт блока (ТЗ §9). Новый блок добавляется одним объектом
 * этого типа и регистрацией в реестре — без правки ядра редактора/рендера.
 */
export type BlockCategory = "layout" | "content" | "media" | "interactive";

export type BlockDefinition = {
  /** Уникальный ключ типа блока — попадает в JSON-дерево страницы. */
  type: string;
  /** Человекочитаемое имя в редакторе (RU). */
  label: string;
  /** Группа в боковой панели Puck. */
  category: BlockCategory;
  /** Конфигурация Puck: поля + дефолты + render. */
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  config: ComponentConfig<any>;
  /** Презентационный компонент для лёгкого публичного рендера (без Puck). */
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  view: ComponentType<any>;
};

export const CATEGORY_LABELS: Record<BlockCategory, string> = {
  layout: "Структура",
  content: "Контент",
  media: "Медиа",
  interactive: "Интерактив",
};
