import { cn } from "@/lib/utils";

import type { BlockDefinition } from "./types";

export type HeaderLink = { label: string; href: string };
export type HeaderProps = {
  logo: string;
  links: HeaderLink[];
  ctaText: string;
  ctaHref: string;
  sticky: boolean;
};

export function HeaderView({ logo, links, ctaText, ctaHref, sticky }: HeaderProps) {
  return (
    <header
      className={cn(
        "z-40 w-full border-b border-border bg-background/95 backdrop-blur",
        sticky && "sticky top-0",
      )}
    >
      <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-6 py-4">
        <span className="text-lg font-semibold text-foreground">{logo}</span>
        <nav className="hidden items-center gap-6 md:flex">
          {(links ?? []).map((l, i) => (
            <a
              key={i}
              href={l.href || "#"}
              className="text-sm text-muted-foreground hover:text-foreground"
            >
              {l.label}
            </a>
          ))}
        </nav>
        {ctaText && (
          <a
            href={ctaHref || "#"}
            className="inline-flex h-9 items-center rounded-[var(--radius)] bg-primary px-4 text-sm font-medium text-primary-foreground hover:opacity-90"
          >
            {ctaText}
          </a>
        )}
      </div>
    </header>
  );
}

export const headerBlock: BlockDefinition = {
  type: "Header",
  label: "Header / Навигация",
  category: "layout",
  view: HeaderView,
  config: {
    label: "Header / Навигация",
    fields: {
      logo: { type: "text", label: "Логотип (текст)" },
      links: {
        type: "array",
        label: "Пункты меню",
        getItemSummary: (i: HeaderLink) => i?.label || "Пункт",
        arrayFields: {
          label: { type: "text", label: "Текст" },
          href: { type: "text", label: "Ссылка" },
        },
        defaultItemProps: { label: "Раздел", href: "#" },
      },
      ctaText: { type: "text", label: "Кнопка (текст)" },
      ctaHref: { type: "text", label: "Кнопка (ссылка)" },
      sticky: {
        type: "radio",
        label: "Прилипание при скролле",
        options: [
          { label: "Да", value: true },
          { label: "Нет", value: false },
        ],
      },
    },
    defaultProps: {
      logo: "smth.",
      links: [
        { label: "Возможности", href: "#features" },
        { label: "Контакты", href: "#footer" },
      ],
      ctaText: "Связаться",
      ctaHref: "#",
      sticky: true,
    },
    render: (props) => <HeaderView {...(props as unknown as HeaderProps)} />,
  },
};
