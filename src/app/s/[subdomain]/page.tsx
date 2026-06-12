import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { getPublishedSiteBySubdomain } from "@/lib/actions/sites";
import { PageRenderer } from "@/components/page-renderer";

// ISR: опубликованная страница кэшируется и отдаётся как быстрая статика (ТЗ §7.7).
export const revalidate = 300;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ subdomain: string }>;
}): Promise<Metadata> {
  const { subdomain } = await params;
  const data = await getPublishedSiteBySubdomain(subdomain);
  return { title: data?.site.name ?? "Страница не найдена" };
}

export default async function PublicSitePage({
  params,
}: {
  params: Promise<{ subdomain: string }>;
}) {
  const { subdomain } = await params;
  const data = await getPublishedSiteBySubdomain(subdomain);
  if (!data) notFound();

  return (
    <PageRenderer
      content={data.content}
      design={data.site.design}
      siteId={data.site.id}
    />
  );
}
