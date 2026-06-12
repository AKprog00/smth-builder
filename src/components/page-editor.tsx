"use client";

import { Puck, type Data } from "@measured/puck";
import "@measured/puck/puck.css";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";

import { puckConfig } from "@/blocks/registry";
import { savePageContent } from "@/lib/actions/pages";
import { publishSite } from "@/lib/actions/publish";
import { DesignScope } from "@/components/design-scope";
import { SiteProvider } from "@/components/site-context";
import type { PageContent, SiteDesign } from "@/lib/types";

type Props = {
  pageId: string;
  siteId: string;
  siteName: string;
  initialData: Data;
  design: SiteDesign;
  /** Может ли пользователь менять схематику (набор/порядок блоков). */
  canManageSchema: boolean;
  /** Может ли пользователь публиковать (site:publish — только админ). */
  canPublish: boolean;
};

type Status = "idle" | "saving" | "saved" | "publishing" | "published" | "error";

export function PageEditor({
  pageId,
  siteId,
  siteName,
  initialData,
  design,
  canManageSchema,
  canPublish,
}: Props) {
  const router = useRouter();
  const dataRef = useRef<Data>(initialData);
  const [status, setStatus] = useState<Status>("idle");

  function flash(s: Status) {
    setStatus(s);
    setTimeout(() => setStatus("idle"), 1800);
  }

  // Сохранение черновика (правка содержимого). Превью читает черновик.
  async function save() {
    setStatus("saving");
    try {
      await savePageContent(pageId, dataRef.current as unknown as PageContent);
      flash("saved");
    } catch {
      flash("error");
    }
  }

  // Публикация: сохраняем черновик и фиксируем снимок для публичного сайта.
  async function publish() {
    setStatus("publishing");
    try {
      await savePageContent(pageId, dataRef.current as unknown as PageContent);
      await publishSite(siteId);
      flash("published");
    } catch {
      flash("error");
    }
  }

  const statusText = {
    idle: siteName,
    saving: "Сохранение…",
    saved: "Сохранено ✓",
    publishing: "Публикация…",
    published: "Опубликовано ✓",
    error: "Ошибка",
  }[status];

  const busy = status === "saving" || status === "publishing";

  return (
    <DesignScope design={design} className="h-full">
      <SiteProvider siteId={siteId}>
        <Puck
        config={puckConfig}
        data={initialData}
        onChange={(data) => {
          dataRef.current = data;
        }}
        iframe={{ enabled: false }}
        // Редактор без права schema:manage правит только содержимое:
        // нельзя добавлять, перемещать, дублировать и удалять блоки (ТЗ §3).
        permissions={{
          drag: canManageSchema,
          insert: canManageSchema,
          delete: canManageSchema,
          duplicate: canManageSchema,
        }}
        overrides={{
          headerActions: () => (
            <div className="flex items-center gap-2">
              <span className="self-center text-sm text-[var(--puck-color-grey-05)]">
                {statusText}
              </span>
              <button
                type="button"
                onClick={() => router.push("/dashboard")}
                className="rounded-md px-3 py-1.5 text-sm hover:underline"
              >
                ← К сайтам
              </button>
              <button
                type="button"
                onClick={save}
                disabled={busy}
                className="rounded-md border border-neutral-300 bg-white px-3 py-1.5 text-sm font-medium text-neutral-800 hover:bg-neutral-100 disabled:opacity-50"
              >
                Сохранить
              </button>
              {canPublish && (
                <button
                  type="button"
                  onClick={publish}
                  disabled={busy}
                  className="rounded-md bg-blue-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
                >
                  Опубликовать
                </button>
              )}
            </div>
          ),
        }}
        />
      </SiteProvider>
    </DesignScope>
  );
}
