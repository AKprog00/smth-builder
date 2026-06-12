import Link from "next/link";
import { notFound } from "next/navigation";

import { getHomePage, getSiteById } from "@/lib/actions/sites";
import { requirePermission } from "@/lib/auth-guards";
import { PageRenderer } from "@/components/page-renderer";

/**
 * Предпросмотр «как увидит посетитель» (ТЗ §3, §8). Отрисовывает ТЕКУЩЕЕ
 * (в т.ч. неопубликованное, черновик) состояние страницы без панелей редактора.
 * Доступен всем ролям (право site:preview).
 */
export default async function PreviewPage({
  params,
}: {
  params: Promise<{ siteId: string }>;
}) {
  await requirePermission("site:preview");
  const { siteId } = await params;

  const site = await getSiteById(siteId);
  if (!site) notFound();
  const home = await getHomePage(siteId);
  if (!home) notFound();

  return (
    <>
      {/* Тонкая полоса режима предпросмотра — не часть сайта посетителя. */}
      <div className="fixed inset-x-0 top-0 z-50 flex items-center justify-between gap-3 bg-foreground/90 px-4 py-1.5 text-xs text-background backdrop-blur">
        <span>
          Предпросмотр (черновик) · {site.name}
        </span>
        <Link href="/dashboard" className="underline underline-offset-2">
          Закрыть
        </Link>
      </div>
      <PageRenderer content={home.content} design={site.design} siteId={site.id} />
    </>
  );
}
