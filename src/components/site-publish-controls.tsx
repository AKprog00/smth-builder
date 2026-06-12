"use client";

import { useTransition } from "react";

import { publishSite, unpublishSite } from "@/lib/actions/publish";
import { Button } from "@/components/ui/button";

export function SitePublishControls({
  siteId,
  status,
}: {
  siteId: string;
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
    <Button
      onClick={toggle}
      disabled={pending}
      size="sm"
      variant={isPublished ? "outline" : "default"}
    >
      {pending ? "…" : isPublished ? "Снять с публикации" : "Опубликовать"}
    </Button>
  );
}
