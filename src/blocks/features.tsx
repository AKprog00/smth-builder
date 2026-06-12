import { WIDTH_FIELD_OPTIONS } from "@/lib/types";
import { cn } from "@/lib/utils";

import type { BlockDefinition } from "./types";

export type Feature = { icon: string; title: string; text: string };
export type FeaturesProps = {
  heading: string;
  columns: number;
  items: Feature[];
};

export function FeaturesView({ heading, columns, items }: FeaturesProps) {
  const cols = Math.min(Math.max(columns || 3, 2), 4);
  const gridCols = {
    2: "sm:grid-cols-2",
    3: "sm:grid-cols-2 lg:grid-cols-3",
    4: "sm:grid-cols-2 lg:grid-cols-4",
  }[cols];

  return (
    <section id="features" className="bg-background px-6 py-16">
      <div className="mx-auto max-w-5xl">
        {heading && (
          <h2 className="mb-10 text-center text-3xl font-semibold tracking-tight text-foreground">
            {heading}
          </h2>
        )}
        <div className={cn("grid grid-cols-1 gap-6", gridCols)}>
          {(items ?? []).map((it, i) => (
            <div
              key={i}
              className="rounded-[var(--radius)] border border-border bg-card p-6 text-card-foreground"
            >
              <div className="mb-3 text-3xl">{it.icon}</div>
              <h3 className="mb-1 text-lg font-medium">{it.title}</h3>
              <p className="text-sm text-muted-foreground">{it.text}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export const featuresBlock: BlockDefinition = {
  type: "Features",
  label: "Features — преимущества",
  category: "content",
  view: FeaturesView,
  config: {
    label: "Features — преимущества",
    fields: {
      heading: { type: "text", label: "Заголовок" },
      columns: { type: "number", label: "Колонок (2–4)", min: 2, max: 4 },
      items: {
        type: "array",
        label: "Карточки",
        getItemSummary: (i: Feature) => i?.title || "Карточка",
        arrayFields: {
          icon: { type: "text", label: "Иконка (эмодзи)" },
          title: { type: "text", label: "Заголовок" },
          text: { type: "textarea", label: "Текст" },
        },
        defaultItemProps: { icon: "✨", title: "Преимущество", text: "Описание." },
      },
      width: { type: "select", label: "Ширина", options: WIDTH_FIELD_OPTIONS },
    },
    defaultProps: {
      heading: "Почему мы",
      columns: 3,
      items: [
        { icon: "⚡", title: "Быстро", text: "Запуск за минуты." },
        { icon: "🎨", title: "Гибко", text: "Темы и блоки под вас." },
        { icon: "🔒", title: "Надёжно", text: "Роли и права доступа." },
      ],
      width: "full",
    },
    render: (props) => <FeaturesView {...(props as unknown as FeaturesProps)} />,
  },
};
