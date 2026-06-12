import { WIDTH_FIELD_OPTIONS } from "@/lib/types";
import { cn } from "@/lib/utils";

import type { BlockDefinition } from "./types";

export type TextProps = {
  heading: string;
  content: string;
  align: "left" | "center";
};

export function TextView({ heading, content, align }: TextProps) {
  return (
    <section className="bg-background px-6 py-16 text-foreground">
      <div
        className={cn(
          "mx-auto max-w-3xl space-y-4",
          align === "center" ? "text-center" : "text-left",
        )}
      >
        {heading && <h2 className="text-3xl font-semibold tracking-tight">{heading}</h2>}
        {content && (
          <div className="space-y-4 text-lg leading-relaxed text-muted-foreground">
            {content.split("\n\n").map((para, i) => (
              <p key={i}>{para}</p>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

export const textBlock: BlockDefinition = {
  type: "Text",
  label: "Текст",
  category: "content",
  view: TextView,
  config: {
    label: "Текст",
    fields: {
      heading: { type: "text", label: "Заголовок" },
      content: { type: "textarea", label: "Текст (абзацы через пустую строку)" },
      align: {
        type: "radio",
        label: "Выравнивание",
        options: [
          { label: "Слева", value: "left" },
          { label: "По центру", value: "center" },
        ],
      },
      width: { type: "select", label: "Ширина", options: WIDTH_FIELD_OPTIONS },
    },
    defaultProps: {
      heading: "Заголовок раздела",
      content:
        "Первый абзац описания. Расскажите о продукте простыми словами.\n\nВторой абзац с дополнительными деталями.",
      align: "left",
      width: "full",
    },
    render: (props) => <TextView {...(props as unknown as TextProps)} />,
  },
};
