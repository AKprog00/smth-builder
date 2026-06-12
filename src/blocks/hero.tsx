import { cn } from "@/lib/utils";

import { imageField } from "./fields/image-field";
import type { BlockDefinition } from "./types";

export type HeroProps = {
  title: string;
  subtitle: string;
  ctaText: string;
  ctaHref: string;
  align: "left" | "center";
  background: "surface" | "primary" | "muted" | "image";
  backgroundImage: string;
};

/** Презентационный компонент Hero — используется и в редакторе, и в публичном рендере. */
export function HeroView({
  title,
  subtitle,
  ctaText,
  ctaHref,
  align,
  background,
  backgroundImage,
}: HeroProps) {
  const hasImage = background === "image" && Boolean(backgroundImage);
  const bgClass = {
    surface: "bg-background text-foreground",
    primary: "bg-primary text-primary-foreground",
    muted: "bg-muted text-foreground",
    // Режим «изображение»: при наличии картинки — белый текст поверх фото,
    // без картинки — приглушённый фон (а не чёрный экран).
    image: hasImage ? "text-white" : "bg-muted text-foreground",
  }[background];

  return (
    <section
      className={cn("relative px-6 py-24 md:py-32", bgClass)}
      style={
        hasImage
          ? {
              backgroundImage: `linear-gradient(rgba(0,0,0,0.4),rgba(0,0,0,0.4)), url("${backgroundImage}")`,
              backgroundSize: "cover",
              backgroundPosition: "center",
            }
          : undefined
      }
    >
      <div
        className={cn(
          "mx-auto flex max-w-3xl flex-col gap-6",
          align === "center" ? "items-center text-center" : "items-start text-left",
        )}
      >
        {title && (
          <h1 className="text-4xl font-bold tracking-tight md:text-5xl">{title}</h1>
        )}
        {subtitle && <p className="max-w-2xl text-lg opacity-90">{subtitle}</p>}
        {ctaText && (
          <a
            href={ctaHref || "#"}
            className="inline-flex h-11 items-center justify-center rounded-[var(--radius)] bg-primary px-6 font-medium text-primary-foreground transition-opacity hover:opacity-90 data-[on-image=true]:bg-background data-[on-image=true]:text-foreground"
            data-on-image={hasImage ? "true" : undefined}
          >
            {ctaText}
          </a>
        )}
      </div>
    </section>
  );
}

export const heroBlock: BlockDefinition = {
  type: "Hero",
  label: "Hero — первый экран",
  category: "layout",
  view: HeroView,
  config: {
    label: "Hero — первый экран",
    fields: {
      title: { type: "text", label: "Заголовок" },
      subtitle: { type: "textarea", label: "Подзаголовок" },
      ctaText: { type: "text", label: "Текст кнопки" },
      ctaHref: { type: "text", label: "Ссылка кнопки" },
      align: {
        type: "radio",
        label: "Выравнивание",
        options: [
          { label: "По левому краю", value: "left" },
          { label: "По центру", value: "center" },
        ],
      },
      background: {
        type: "select",
        label: "Фон",
        options: [
          { label: "Светлый (surface)", value: "surface" },
          { label: "Акцент (primary)", value: "primary" },
          { label: "Приглушённый (muted)", value: "muted" },
          { label: "Изображение", value: "image" },
        ],
      },
      backgroundImage: imageField("Фоновое изображение"),
    },
    defaultProps: {
      title: "Заголовок вашего лендинга",
      subtitle: "Короткое описание оффера в одно-два предложения.",
      ctaText: "Оставить заявку",
      ctaHref: "#",
      align: "center",
      background: "muted",
      backgroundImage: "",
    },
    render: (props) => <HeroView {...(props as unknown as HeroProps)} />,
  },
};
