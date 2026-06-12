/**
 * Общие типы для редактора и рендерера (ТЗ §6).
 * Один формат данных понимают и Puck-редактор, и публичный рендер.
 */

/** Одна нода блока в дереве страницы. */
export type BlockNode = {
  type: string;
  props: Record<string, unknown> & { id?: string };
};

/**
 * Дерево блоков страницы. Структурно совместимо с `Data` из @measured/puck:
 * - `content` — корневой список блоков по порядку
 * - `root`    — пропсы корневого контейнера страницы
 * - `zones`   — вложенные слоты (для блоков-контейнеров)
 */
export type PageContent = {
  content: BlockNode[];
  root: { props?: Record<string, unknown> };
  zones?: Record<string, BlockNode[]>;
};

/** Пустое дерево страницы — стартовое значение для новой страницы. */
export const EMPTY_PAGE_CONTENT: PageContent = {
  content: [],
  root: { props: {} },
};

/** Идентификаторы готовых цветовых тем (ТЗ §4). */
export type ThemeId =
  | "light"
  | "dark"
  | "ocean"
  | "sunset"
  | "forest"
  | "violet";

/** Идентификаторы пресетов стилистики (типографика/радиусы/плотность). */
export type StylePresetId = "strict" | "soft" | "minimal";

/** Настройки дизайна сайта — хранятся в sites.design (JSONB). */
export type SiteDesign = {
  /** Базовая цветовая тема. */
  theme: ThemeId;
  /** Пресет стилистики. */
  stylePreset: StylePresetId;
  /** Ручная кастомизация палитры (переопределяет тему). */
  customColors?: {
    primary?: string;
    accent?: string;
  };
};

/** Дизайн по умолчанию для нового сайта. */
export const DEFAULT_SITE_DESIGN: SiteDesign = {
  theme: "light",
  stylePreset: "strict",
};
