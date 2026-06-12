import type { BlockDefinition } from "./types";

export type CtaProps = {
  heading: string;
  text: string;
  buttonText: string;
  buttonHref: string;
};

export function CtaView({ heading, text, buttonText, buttonHref }: CtaProps) {
  return (
    <section className="bg-primary px-6 py-20 text-primary-foreground">
      <div className="mx-auto flex max-w-3xl flex-col items-center gap-5 text-center">
        {heading && <h2 className="text-3xl font-bold tracking-tight">{heading}</h2>}
        {text && <p className="max-w-xl text-lg opacity-90">{text}</p>}
        {buttonText && (
          <a
            href={buttonHref || "#"}
            className="inline-flex h-11 items-center rounded-[var(--radius)] bg-background px-6 font-medium text-foreground hover:opacity-90"
          >
            {buttonText}
          </a>
        )}
      </div>
    </section>
  );
}

export const ctaBlock: BlockDefinition = {
  type: "Cta",
  label: "CTA-секция",
  category: "content",
  view: CtaView,
  config: {
    label: "CTA-секция",
    fields: {
      heading: { type: "text", label: "Заголовок" },
      text: { type: "textarea", label: "Текст" },
      buttonText: { type: "text", label: "Кнопка (текст)" },
      buttonHref: { type: "text", label: "Кнопка (ссылка)" },
    },
    defaultProps: {
      heading: "Готовы начать?",
      text: "Оставьте заявку — мы свяжемся с вами в течение дня.",
      buttonText: "Оставить заявку",
      buttonHref: "#",
    },
    render: (props) => <CtaView {...(props as unknown as CtaProps)} />,
  },
};
