import type { BlockDefinition } from "./types";

export type FooterLink = { label: string; href: string };
export type FooterSocial = { platform: string; href: string };

export type FooterProps = {
  companyName: string;
  description: string;
  links: FooterLink[];
  socials: FooterSocial[];
  copyright: string;
};

export function FooterView({
  companyName,
  description,
  links,
  socials,
  copyright,
}: FooterProps) {
  return (
    <footer className="border-t border-border bg-muted px-6 py-12 text-foreground">
      <div className="mx-auto flex max-w-5xl flex-col gap-8 md:flex-row md:justify-between">
        <div className="max-w-sm space-y-2">
          {companyName && <p className="text-lg font-semibold">{companyName}</p>}
          {description && (
            <p className="text-sm text-muted-foreground">{description}</p>
          )}
        </div>
        <div className="flex gap-12">
          {(links?.length ?? 0) > 0 && (
            <nav className="space-y-2">
              {links.map((l, i) => (
                <a
                  key={i}
                  href={l.href || "#"}
                  className="block text-sm text-muted-foreground hover:text-foreground"
                >
                  {l.label}
                </a>
              ))}
            </nav>
          )}
          {(socials?.length ?? 0) > 0 && (
            <nav className="space-y-2">
              {socials.map((s, i) => (
                <a
                  key={i}
                  href={s.href || "#"}
                  className="block text-sm text-muted-foreground hover:text-foreground"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {s.platform}
                </a>
              ))}
            </nav>
          )}
        </div>
      </div>
      {copyright && (
        <p className="mx-auto mt-8 max-w-5xl text-xs text-muted-foreground">
          {copyright}
        </p>
      )}
    </footer>
  );
}

export const footerBlock: BlockDefinition = {
  type: "Footer",
  label: "Footer — подвал",
  category: "layout",
  view: FooterView,
  config: {
    label: "Footer — подвал",
    fields: {
      companyName: { type: "text", label: "Название" },
      description: { type: "textarea", label: "Описание" },
      links: {
        type: "array",
        label: "Ссылки",
        getItemSummary: (item: FooterLink) => item?.label || "Ссылка",
        arrayFields: {
          label: { type: "text", label: "Текст" },
          href: { type: "text", label: "Ссылка" },
        },
        defaultItemProps: { label: "Раздел", href: "#" },
      },
      socials: {
        type: "array",
        label: "Соцсети",
        getItemSummary: (item: FooterSocial) => item?.platform || "Соцсеть",
        arrayFields: {
          platform: { type: "text", label: "Платформа" },
          href: { type: "text", label: "Ссылка" },
        },
        defaultItemProps: { platform: "Telegram", href: "#" },
      },
      copyright: { type: "text", label: "Копирайт" },
    },
    defaultProps: {
      companyName: "smth.",
      description: "Короткое описание компании или проекта.",
      links: [
        { label: "О нас", href: "#" },
        { label: "Контакты", href: "#" },
      ],
      socials: [{ platform: "Telegram", href: "#" }],
      copyright: "© 2026 smth. Все права защищены.",
    },
    render: (props) => <FooterView {...(props as unknown as FooterProps)} />,
  },
};
