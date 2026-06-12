"use client";

import { createContext, useContext, type ReactNode } from "react";

/** Контекст текущего сайта для блоков (напр. форма знает, куда слать заявку). */
const SiteContext = createContext<{ siteId: string | null }>({ siteId: null });

export function SiteProvider({
  siteId,
  children,
}: {
  siteId: string | null;
  children: ReactNode;
}) {
  return <SiteContext.Provider value={{ siteId }}>{children}</SiteContext.Provider>;
}

export function useSiteId() {
  return useContext(SiteContext).siteId;
}
