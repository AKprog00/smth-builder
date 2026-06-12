import type { ReactNode } from "react";

import { resolveDesignVars } from "@/lib/design";
import type { SiteDesign } from "@/lib/types";

/**
 * Оборачивает контент сайта и применяет дизайн-токены (тема + стилистика)
 * через CSS-переменные. Один и тот же компонент используется в редакторе
 * и на публичной странице — гарантирует одинаковый рендер.
 */
export function DesignScope({
  design,
  children,
  className,
}: {
  design: SiteDesign;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      data-design-scope=""
      style={resolveDesignVars(design)}
      className={className}
    >
      {children}
    </div>
  );
}
