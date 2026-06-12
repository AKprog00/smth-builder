import type { CSSProperties } from "react";

import type { SiteDesign, StylePresetId, ThemeId } from "@/lib/types";

/**
 * Дизайн-токены (ТЗ §4). Всё визуальное вынесено в CSS-переменные.
 * Темы переопределяют цветовые токены, пресеты стилистики — радиусы/типографику.
 * Блоки используют только эти токены, без хардкода значений.
 */
type TokenVars = Record<`--${string}`, string>;

// Нейтральная светлая база (значения совместимы с shadcn :root).
const LIGHT_BASE: TokenVars = {
  "--background": "oklch(1 0 0)",
  "--foreground": "oklch(0.145 0 0)",
  "--card": "oklch(1 0 0)",
  "--card-foreground": "oklch(0.145 0 0)",
  "--popover": "oklch(1 0 0)",
  "--popover-foreground": "oklch(0.145 0 0)",
  "--primary": "oklch(0.205 0 0)",
  "--primary-foreground": "oklch(0.985 0 0)",
  "--secondary": "oklch(0.97 0 0)",
  "--secondary-foreground": "oklch(0.205 0 0)",
  "--muted": "oklch(0.97 0 0)",
  "--muted-foreground": "oklch(0.556 0 0)",
  "--accent": "oklch(0.97 0 0)",
  "--accent-foreground": "oklch(0.205 0 0)",
  "--border": "oklch(0.922 0 0)",
  "--input": "oklch(0.922 0 0)",
  "--ring": "oklch(0.708 0 0)",
};

// Тёмная база (значения совместимы с shadcn .dark).
const DARK_BASE: TokenVars = {
  "--background": "oklch(0.145 0 0)",
  "--foreground": "oklch(0.985 0 0)",
  "--card": "oklch(0.205 0 0)",
  "--card-foreground": "oklch(0.985 0 0)",
  "--popover": "oklch(0.205 0 0)",
  "--popover-foreground": "oklch(0.985 0 0)",
  "--primary": "oklch(0.922 0 0)",
  "--primary-foreground": "oklch(0.205 0 0)",
  "--secondary": "oklch(0.269 0 0)",
  "--secondary-foreground": "oklch(0.985 0 0)",
  "--muted": "oklch(0.269 0 0)",
  "--muted-foreground": "oklch(0.708 0 0)",
  "--accent": "oklch(0.269 0 0)",
  "--accent-foreground": "oklch(0.985 0 0)",
  "--border": "oklch(1 0 0 / 10%)",
  "--input": "oklch(1 0 0 / 15%)",
  "--ring": "oklch(0.556 0 0)",
};

/** Светлая тема с цветным акцентом (primary/accent тонируются). */
function accent(primary: string, ring: string, tint: string): TokenVars {
  return {
    ...LIGHT_BASE,
    "--primary": primary,
    "--primary-foreground": "oklch(0.985 0 0)",
    "--ring": ring,
    "--accent": tint,
    "--accent-foreground": primary,
    "--secondary": tint,
    "--secondary-foreground": primary,
  };
}

export const THEMES: Record<ThemeId, TokenVars> = {
  light: LIGHT_BASE,
  dark: DARK_BASE,
  ocean: accent("oklch(0.55 0.16 245)", "oklch(0.65 0.16 245)", "oklch(0.95 0.03 245)"),
  sunset: accent("oklch(0.62 0.2 35)", "oklch(0.7 0.2 35)", "oklch(0.95 0.04 45)"),
  forest: accent("oklch(0.52 0.13 150)", "oklch(0.62 0.13 150)", "oklch(0.95 0.03 150)"),
  violet: accent("oklch(0.52 0.2 290)", "oklch(0.62 0.2 290)", "oklch(0.95 0.03 290)"),
};

export const THEME_LABELS: Record<ThemeId, string> = {
  light: "Светлая",
  dark: "Тёмная",
  ocean: "Океан",
  sunset: "Закат",
  forest: "Лес",
  violet: "Фиалка",
};

/** Пресеты стилистики: радиус + типографика заголовков. */
export const STYLE_PRESETS: Record<StylePresetId, TokenVars> = {
  strict: {
    "--radius": "0.25rem",
    "--heading-weight": "700",
    "--heading-tracking": "-0.02em",
  },
  soft: {
    "--radius": "1rem",
    "--heading-weight": "600",
    "--heading-tracking": "-0.01em",
  },
  minimal: {
    "--radius": "0.375rem",
    "--heading-weight": "500",
    "--heading-tracking": "0em",
  },
};

export const STYLE_PRESET_LABELS: Record<StylePresetId, string> = {
  strict: "Строгая",
  soft: "Мягкая / округлая",
  minimal: "Минимал",
};

/**
 * Превращает настройки дизайна сайта в объект CSS-переменных для inline-style.
 * Применяется одинаково в редакторе (превью) и на публичной странице.
 */
export function resolveDesignVars(design: SiteDesign): CSSProperties {
  const vars: TokenVars = {
    ...THEMES[design.theme],
    ...STYLE_PRESETS[design.stylePreset],
  };

  // Ручная кастомизация палитры переопределяет тему (ТЗ §4).
  if (design.customColors?.primary) {
    vars["--primary"] = design.customColors.primary;
    vars["--ring"] = design.customColors.primary;
  }
  if (design.customColors?.accent) {
    vars["--accent"] = design.customColors.accent;
    vars["--accent-foreground"] = design.customColors.primary ?? vars["--accent-foreground"];
  }

  return vars as CSSProperties;
}
