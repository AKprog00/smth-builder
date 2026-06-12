import type { Data } from "@measured/puck";
import { notFound } from "next/navigation";

import { getHomePage, getSiteById } from "@/lib/actions/sites";
import { requirePermission } from "@/lib/auth-guards";
import { can } from "@/lib/rbac";
import { PageEditor } from "@/components/page-editor";

export default async function EditorPage({
  params,
}: {
  params: Promise<{ siteId: string }>;
}) {
  const user = await requirePermission("content:edit");
  const { siteId } = await params;

  const site = await getSiteById(siteId);
  if (!site) notFound();
  const page = await getHomePage(siteId);
  if (!page) notFound();

  return (
    <div className="h-screen">
      <PageEditor
        pageId={page.id}
        siteId={site.id}
        siteName={site.name}
        initialData={page.content as unknown as Data}
        design={site.design}
        canManageSchema={can(user.role, "schema:manage")}
        canPublish={can(user.role, "site:publish")}
      />
    </div>
  );
}
