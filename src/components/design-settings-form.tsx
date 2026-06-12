"use client";

import { useState, useTransition } from "react";

import { HeroView } from "@/blocks/hero";
import { TextView } from "@/blocks/text";
import { updateSiteDesign } from "@/lib/actions/design";
import {
  STYLE_PRESET_LABELS,
  STYLE_PRESETS,
  THEME_LABELS,
  THEMES,
} from "@/lib/design";
import type { SiteDesign, StylePresetId, ThemeId } from "@/lib/types";
import { DesignScope } from "@/components/design-scope";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const THEME_IDS = Object.keys(THEMES) as ThemeId[];
const PRESET_IDS = Object.keys(STYLE_PRESETS) as StylePresetId[];

export function DesignSettingsForm({
  siteId,
  initial,
}: {
  siteId: string;
  initial: SiteDesign;
}) {
  const [design, setDesign] = useState<SiteDesign>(initial);
  const [saved, setSaved] = useState(false);
  const [pending, startTransition] = useTransition();

  function patch(p: Partial<SiteDesign>) {
    setDesign((d) => ({ ...d, ...p }));
    setSaved(false);
  }

  function patchColor(key: "primary" | "accent", value: string) {
    setDesign((d) => ({
      ...d,
      customColors: { ...d.customColors, [key]: value || undefined },
    }));
    setSaved(false);
  }

  function save() {
    startTransition(async () => {
      await updateSiteDesign(siteId, design);
      setSaved(true);
    });
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[320px_1fr]">
      <div className="space-y-6">
        {/* Цветовая тема */}
        <div className="space-y-2">
          <Label>Цветовая тема</Label>
          <div className="grid grid-cols-3 gap-2">
            {THEME_IDS.map((id) => (
              <button
                key={id}
                type="button"
                onClick={() => patch({ theme: id })}
                data-active={design.theme === id}
                className="rounded-md border border-border px-2 py-2 text-xs data-[active=true]:border-primary data-[active=true]:ring-2 data-[active=true]:ring-primary/40"
              >
                <span
                  className="mb-1 block h-6 w-full rounded"
                  style={{ background: THEMES[id]["--primary"] }}
                />
                {THEME_LABELS[id]}
              </button>
            ))}
          </div>
        </div>

        {/* Стилистика */}
        <div className="space-y-2">
          <Label>Стилистика</Label>
          <div className="grid grid-cols-3 gap-2">
            {PRESET_IDS.map((id) => (
              <button
                key={id}
                type="button"
                onClick={() => patch({ stylePreset: id })}
                data-active={design.stylePreset === id}
                className="rounded-md border border-border px-2 py-2 text-xs data-[active=true]:border-primary data-[active=true]:ring-2 data-[active=true]:ring-primary/40"
              >
                {STYLE_PRESET_LABELS[id]}
              </button>
            ))}
          </div>
        </div>

        {/* Ручная палитра */}
        <div className="space-y-3">
          <Label>Кастомная палитра (необязательно)</Label>
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-3">
              <span className="text-sm text-muted-foreground">Основной</span>
              <Input
                placeholder="напр. oklch(0.55 0.16 245) или #2563eb"
                defaultValue={design.customColors?.primary ?? ""}
                onChange={(e) => patchColor("primary", e.target.value)}
                className="max-w-[200px]"
              />
            </div>
            <div className="flex items-center justify-between gap-3">
              <span className="text-sm text-muted-foreground">Акцент</span>
              <Input
                placeholder="напр. #f59e0b"
                defaultValue={design.customColors?.accent ?? ""}
                onChange={(e) => patchColor("accent", e.target.value)}
                className="max-w-[200px]"
              />
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <Button onClick={save} disabled={pending}>
            {pending ? "Сохранение…" : "Сохранить дизайн"}
          </Button>
          {saved && <span className="text-sm text-muted-foreground">Сохранено ✓</span>}
        </div>
      </div>

      {/* Живое превью — те же блоки, что и на сайте */}
      <div className="overflow-hidden rounded-lg border border-border">
        <DesignScope design={design}>
          <HeroView
            title="Заголовок лендинга"
            subtitle="Так выглядит выбранная тема и стилистика."
            ctaText="Призыв к действию"
            ctaHref="#"
            align="center"
            background="muted"
            backgroundImage=""
          />
          <TextView
            heading="Раздел текста"
            content={"Превью обновляется мгновенно при смене темы или стилистики."}
            align="left"
          />
        </DesignScope>
      </div>
    </div>
  );
}
