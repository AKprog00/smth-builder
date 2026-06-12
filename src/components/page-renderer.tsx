import { blockViews } from "@/blocks/registry";
import { DesignScope } from "@/components/design-scope";
import type { PageContent, SiteDesign } from "@/lib/types";

/**
 * Лёгкий публичный рендер страницы из JSON-дерева (ТЗ §1, §7).
 * Не тянет рантайм редактора Puck — только презентационные компоненты блоков,
 * обёрнутые в дизайн-скоуп. Полностью серверный → быстрая статика.
 */
export function PageRenderer({
  content,
  design,
}: {
  content: PageContent;
  design: SiteDesign;
}) {
  return (
    <DesignScope design={design} className="min-h-screen bg-background text-foreground">
      {content.content.map((node, i) => {
        const View = blockViews[node.type];
        if (!View) return null;
        return <View key={(node.props?.id as string) ?? `${node.type}-${i}`} {...node.props} />;
      })}
    </DesignScope>
  );
}
