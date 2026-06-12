"use client";

import { useTransition } from "react";

import { publishSite, unpublishSite } from "@/lib/actions/publish";
import { Button } from "@/components/ui/button";

export function SitePublishControls({
  siteId,
  subdomain,
  status,
}: {
  siteId: string;
  subdomain: string;
  status: "draft" | "published";
}) {
  const [pending, startTransition] = useTransition();
  const isPublished = status === "published";

  function toggle() {
    startTransition(async () => {
      if (isPublished) await unpublishSite(siteId);
      else await publishSite(siteId);
    });
  }

  return (
    <div className="flex items-center gap-2">
      {isPublished && (
        <a
          href={`/s/${subdomain}`}
          target="_blank"
          rel="noopener noreferrer"
          className="text-sm text-primary underline-offset-4 hover:underline"
        >
          Открыть сайт ↗
        </a>
      )}
      <Button
        onClick={toggle}
        disabled={pending}
        size="sm"
        variant={isPublished ? "outline" : "default"}
      >
        {pending
          ? "…"
          : isPublished
            ? "Снять с публикации"
            : "Опубликовать"}
      </Button>
    </div>
  );
}
