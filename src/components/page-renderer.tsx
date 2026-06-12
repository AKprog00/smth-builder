import { blockViews } from "@/blocks/registry";
import { DesignScope } from "@/components/design-scope";
import { SiteProvider } from "@/components/site-context";
import { WIDTH_COL_SPAN, type BlockWidth, type PageContent, type SiteDesign } from "@/lib/types";
import { cn } from "@/lib/utils";

/**
 * Лёгкий публичный рендер страницы из JSON-дерева (ТЗ §1, §7).
 * Не тянет рантайм редактора Puck — только презентационные компоненты блоков,
 * обёрнутые в дизайн-скоуп. Полностью серверный → быстрая статика.
 */
export function PageRenderer({
  content,
  design,
  siteId = null,
}: {
  content: PageContent;
  design: SiteDesign;
  siteId?: string | null;
}) {
  return (
    <SiteProvider siteId={siteId}>
      <DesignScope design={design} className="min-h-screen bg-background text-foreground">
        {/* 12-колоночная сетка: блоки с шириной < full встают в один ряд,
            на мобиле всё сворачивается в одну колонку (Шаг 1). */}
        <div className="grid grid-cols-1 md:grid-cols-12">
          {content.content.map((node, i) => {
            const View = blockViews[node.type];
            if (!View) return null;
            const width = (node.props?.width as BlockWidth) ?? "full";
            return (
              <div
                key={(node.props?.id as string) ?? `${node.type}-${i}`}
                className={cn("min-w-0", WIDTH_COL_SPAN[width] ?? WIDTH_COL_SPAN.full)}
              >
                <View {...node.props} />
              </div>
            );
          })}
        </div>
      </DesignScope>
    </SiteProvider>
  );
}
