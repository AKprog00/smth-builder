"use client";

import { useState } from "react";

import type { BlockDefinition } from "./types";

export type FaqItem = { question: string; answer: string };
export type FaqProps = { heading: string; items: FaqItem[] };

export function FaqView({ heading, items }: FaqProps) {
  const [open, setOpen] = useState<number | null>(0);

  return (
    <section className="bg-background px-6 py-16">
      <div className="mx-auto max-w-3xl">
        {heading && (
          <h2 className="mb-8 text-center text-3xl font-semibold tracking-tight text-foreground">
            {heading}
          </h2>
        )}
        <div className="divide-y divide-border rounded-[var(--radius)] border border-border">
          {(items ?? []).map((item, i) => {
            const isOpen = open === i;
            return (
              <div key={i}>
                <button
                  type="button"
                  onClick={() => setOpen(isOpen ? null : i)}
                  aria-expanded={isOpen}
                  className="flex w-full items-center justify-between gap-4 px-4 py-4 text-left font-medium text-foreground"
                >
                  <span>{item.question}</span>
                  <span className="shrink-0 text-muted-foreground">
                    {isOpen ? "−" : "+"}
                  </span>
                </button>
                {isOpen && item.answer && (
                  <p className="px-4 pb-4 text-sm text-muted-foreground">
                    {item.answer}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export const faqBlock: BlockDefinition = {
  type: "Faq",
  label: "FAQ / Аккордеон",
  category: "interactive",
  view: FaqView,
  config: {
    label: "FAQ / Аккордеон",
    fields: {
      heading: { type: "text", label: "Заголовок" },
      items: {
        type: "array",
        label: "Вопросы",
        getItemSummary: (i: FaqItem) => i?.question || "Вопрос",
        arrayFields: {
          question: { type: "text", label: "Вопрос" },
          answer: { type: "textarea", label: "Ответ" },
        },
        defaultItemProps: { question: "Вопрос?", answer: "Ответ." },
      },
    },
    defaultProps: {
      heading: "Частые вопросы",
      items: [
        { question: "Как начать?", answer: "Зарегистрируйтесь и создайте сайт." },
        { question: "Можно сменить тему?", answer: "Да, в настройках дизайна." },
      ],
    },
    render: (props) => <FaqView {...(props as unknown as FaqProps)} />,
  },
};
