import { desc, eq } from "drizzle-orm";
import Link from "next/link";
import { notFound } from "next/navigation";

import { getSiteById } from "@/lib/actions/sites";
import { requirePermission } from "@/lib/auth-guards";
import { db } from "@/db";
import { leads } from "@/db/schema";

export default async function LeadsPage({
  params,
}: {
  params: Promise<{ siteId: string }>;
}) {
  await requirePermission("content:edit");
  const { siteId } = await params;

  const site = await getSiteById(siteId);
  if (!site) notFound();

  const rows = await db.query.leads.findMany({
    where: eq(leads.siteId, siteId),
    orderBy: desc(leads.createdAt),
  });

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold">Заявки: {site.name}</h1>
          <p className="text-muted-foreground">Сообщения из формы обратной связи.</p>
        </div>
        <Link href="/dashboard" className="text-sm text-muted-foreground hover:text-foreground">
          ← К сайтам
        </Link>
      </div>

      {rows.length === 0 ? (
        <p className="text-sm text-muted-foreground">Заявок пока нет.</p>
      ) : (
        <div className="divide-y divide-border rounded-lg border border-border">
          {rows.map((lead) => (
            <div key={lead.id} className="space-y-1 px-4 py-3">
              <div className="flex items-center justify-between gap-4">
                <p className="font-medium">{lead.name}</p>
                <p className="text-sm text-muted-foreground">
                  {lead.createdAt.toLocaleString("ru-RU")}
                </p>
              </div>
              <p className="text-sm text-muted-foreground">{lead.email}</p>
              <p className="text-sm">{lead.message}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
