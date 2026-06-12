"use client";

/* eslint-disable @next/next/no-img-element */
import { useRef, useState } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

type Props = {
  value: string;
  onChange: (url: string) => void;
  /** Эндпоинт загрузки (`/api/media/<siteId>` или `/api/profile/avatar`). */
  endpoint: string;
  placeholder?: string;
  /** Круглое превью (для аватара). */
  round?: boolean;
  /** Показывать мини-превью слева от кнопок (выкл, если превью есть рядом). */
  showPreview?: boolean;
};

/**
 * Поле картинки: «Загрузить файл / вставить URL». Файл уходит в объектное
 * хранилище через `endpoint`, обратно приходит URL — он и есть значение поля.
 */
export function ImageUploadField({
  value,
  onChange,
  endpoint,
  placeholder = "https://…",
  round = false,
  showPreview = true,
}: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function upload(file: File) {
    setBusy(true);
    setError(null);
    try {
      const body = new FormData();
      body.append("file", file);
      const res = await fetch(endpoint, { method: "POST", body });
      const data = (await res.json().catch(() => null)) as
        | { url?: string; error?: string }
        | null;
      if (!res.ok || !data?.url) {
        setError(data?.error ?? "Не удалось загрузить файл.");
        return;
      }
      onChange(data.url);
    } catch {
      setError("Сеть недоступна, попробуйте ещё раз.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-2">
      <div className="flex items-center gap-3">
        {showPreview &&
          (value ? (
            <img
              src={value}
              alt=""
              className={`size-12 border border-border object-cover ${
                round ? "rounded-full" : "rounded-md"
              }`}
            />
          ) : (
            <span
              className={`flex size-12 items-center justify-center bg-muted text-xs text-muted-foreground ${
                round ? "rounded-full" : "rounded-md"
              }`}
            >
              нет
            </span>
          ))}

        <input
          ref={inputRef}
          type="file"
          accept="image/png,image/jpeg,image/webp,image/gif,image/avif"
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) void upload(file);
            e.target.value = "";
          }}
        />
        <Button
          type="button"
          variant="outline"
          className="h-9"
          disabled={busy}
          onClick={() => inputRef.current?.click()}
        >
          {busy ? "Загрузка…" : "Загрузить"}
        </Button>
        {value && (
          <Button
            type="button"
            variant="ghost"
            className="h-9"
            disabled={busy}
            onClick={() => onChange("")}
          >
            Убрать
          </Button>
        )}
      </div>

      <Input
        value={value}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
      />

      {error && <p className="text-sm text-destructive">{error}</p>}
    </div>
  );
}
