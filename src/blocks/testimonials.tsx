/* eslint-disable @next/next/no-img-element */
import { imageField } from "./fields/image-field";
import type { BlockDefinition } from "./types";

export type Testimonial = { photo: string; name: string; quote: string };
export type TestimonialsProps = {
  heading: string;
  items: Testimonial[];
};

export function TestimonialsView({ heading, items }: TestimonialsProps) {
  return (
    <section className="bg-muted px-6 py-16">
      <div className="mx-auto max-w-5xl">
        {heading && (
          <h2 className="mb-10 text-center text-3xl font-semibold tracking-tight text-foreground">
            {heading}
          </h2>
        )}
        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {(items ?? []).map((t, i) => (
            <figure
              key={i}
              className="flex flex-col gap-4 rounded-[var(--radius)] border border-border bg-card p-6 text-card-foreground"
            >
              <blockquote className="text-sm leading-relaxed">«{t.quote}»</blockquote>
              <figcaption className="mt-auto flex items-center gap-3">
                {t.photo ? (
                  <img
                    src={t.photo}
                    alt={t.name}
                    className="size-10 rounded-full object-cover"
                  />
                ) : (
                  <span className="flex size-10 items-center justify-center rounded-full bg-muted text-sm text-muted-foreground">
                    {t.name?.[0] ?? "?"}
                  </span>
                )}
                <span className="text-sm font-medium">{t.name}</span>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}

export const testimonialsBlock: BlockDefinition = {
  type: "Testimonials",
  label: "Отзывы",
  category: "content",
  view: TestimonialsView,
  config: {
    label: "Отзывы",
    fields: {
      heading: { type: "text", label: "Заголовок" },
      items: {
        type: "array",
        label: "Отзывы",
        getItemSummary: (i: Testimonial) => i?.name || "Отзыв",
        arrayFields: {
          photo: imageField("Фото"),
          name: { type: "text", label: "Имя" },
          quote: { type: "textarea", label: "Цитата" },
        },
        defaultItemProps: { photo: "", name: "Имя Фамилия", quote: "Отличный продукт!" },
      },
    },
    defaultProps: {
      heading: "Отзывы клиентов",
      items: [
        { photo: "", name: "Анна", quote: "Собрали лендинг за вечер." },
        { photo: "", name: "Игорь", quote: "Удобно менять тему и блоки." },
        { photo: "", name: "Мария", quote: "Поддержка ролей — то, что нужно." },
      ],
    },
    render: (props) => <TestimonialsView {...(props as unknown as TestimonialsProps)} />,
  },
};
