"use client";

import { Puck, type Data } from "@measured/puck";
import "@measured/puck/puck.css";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { puckConfig } from "@/blocks/registry";
import { savePageContent } from "@/lib/actions/pages";
import { DesignScope } from "@/components/design-scope";
import type { PageContent, SiteDesign } from "@/lib/types";

type Props = {
  pageId: string;
  siteName: string;
  initialData: Data;
  design: SiteDesign;
};

export function PageEditor({ pageId, siteName, initialData, design }: Props) {
  const router = useRouter();
  const [status, setStatus] = useState<"idle" | "saving" | "saved">("idle");

  async function save(data: Data) {
    setStatus("saving");
    await savePageContent(pageId, data as unknown as PageContent);
    setStatus("saved");
    setTimeout(() => setStatus("idle"), 1500);
  }

  return (
    <DesignScope design={design} className="h-full">
      <Puck
        config={puckConfig}
        data={initialData}
        onPublish={save}
        iframe={{ enabled: false }}
        overrides={{
        headerActions: ({ children }) => (
          <>
            <span className="self-center text-sm text-[var(--puck-color-grey-05)]">
              {status === "saving"
                ? "Сохранение…"
                : status === "saved"
                  ? "Сохранено ✓"
                  : siteName}
            </span>
            <button
              type="button"
              onClick={() => router.push("/dashboard")}
              className="rounded-md px-3 text-sm hover:underline"
            >
              ← К сайтам
            </button>
            {children}
          </>
          ),
        }}
      />
    </DesignScope>
  );
}
