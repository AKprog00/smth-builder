import Link from "next/link";

import { listSites } from "@/lib/actions/sites";
import { getCurrentUser } from "@/lib/auth-guards";
import { can } from "@/lib/rbac";
import { CreateSiteForm } from "@/components/create-site-form";
import { SitePublishControls } from "@/components/site-publish-controls";
import { Button } from "@/components/ui/button";

export default async function DashboardPage() {
  const user = (await getCurrentUser())!;
  const sites = await listSites(user.role);
  const canCreate = can(user.role, "schema:manage");
  const canDesign = can(user.role, "design:manage");
  const canPublish = can(user.role, "site:publish");

  return (
    <div className="mx-auto max-w-3xl space-y-8">
      <div>
        <h1 className="text-2xl font-semibold">Сайты</h1>
        <p className="text-muted-foreground">
          Добро пожаловать, {user.name ?? user.email}.
        </p>
      </div>

      {canCreate && (
        <section className="rounded-lg border border-border p-4">
          <h2 className="mb-3 font-medium">Новый сайт</h2>
          <CreateSiteForm />
        </section>
      )}

      <section className="space-y-3">
        {sites.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            {canCreate
              ? "Пока нет сайтов. Создайте первый выше."
              : "Сайтов пока нет. Их создаёт администратор."}
          </p>
        ) : (
          <div className="divide-y divide-border rounded-lg border border-border">
            {sites.map((site) => (
              <div
                key={site.id}
                className="flex items-center justify-between gap-4 px-4 py-3"
              >
                <div className="min-w-0">
                  <p className="truncate font-medium">{site.name}</p>
                  <p className="truncate text-sm text-muted-foreground">
                    {site.subdomain} ·{" "}
                    {site.status === "published" ? "опубликован" : "черновик"}
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  {site.status === "published" && (
                    <a
                      href={`/s/${site.subdomain}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-sm text-primary underline-offset-4 hover:underline"
                    >
                      Открыть сайт ↗
                    </a>
                  )}
                  {canPublish && (
                    <SitePublishControls siteId={site.id} status={site.status} />
                  )}
                  {canDesign && (
                    <Button
                      render={<Link href={`/dashboard/sites/${site.id}/design`} />}
                      size="sm"
                      variant="outline"
                    >
                      Дизайн
                    </Button>
                  )}
                  <Button
                    render={<Link href={`/preview/${site.id}`} />}
                    size="sm"
                    variant="outline"
                  >
                    Предпросмотр
                  </Button>
                  {can(user.role, "content:edit") && (
                    <>
                      <Button
                        render={<Link href={`/dashboard/sites/${site.id}/leads`} />}
                        size="sm"
                        variant="outline"
                      >
                        Заявки
                      </Button>
                      <Button render={<Link href={`/editor/${site.id}`} />} size="sm">
                        Редактор
                      </Button>
                    </>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
