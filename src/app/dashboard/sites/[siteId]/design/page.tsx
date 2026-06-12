import Link from "next/link";
import { notFound } from "next/navigation";

import { getSiteById } from "@/lib/actions/sites";
import { requirePermission } from "@/lib/auth-guards";
import { DesignSettingsForm } from "@/components/design-settings-form";

export default async function DesignPage({
  params,
}: {
  params: Promise<{ siteId: string }>;
}) {
  await requirePermission("design:manage");
  const { siteId } = await params;

  const site = await getSiteById(siteId);
  if (!site) notFound();

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold">Дизайн: {site.name}</h1>
          <p className="text-muted-foreground">
            Тема и стилистика применяются ко всем блокам сайта.
          </p>
        </div>
        <Link
          href="/dashboard"
          className="text-sm text-muted-foreground hover:text-foreground"
        >
          ← К сайтам
        </Link>
      </div>

      <DesignSettingsForm siteId={siteId} initial={site.design} />
    </div>
  );
}
