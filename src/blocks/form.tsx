"use client";

import { useState } from "react";

import { useSiteId } from "@/components/site-context";

import type { BlockDefinition } from "./types";

export type FormProps = {
  heading: string;
  description: string;
  buttonText: string;
  successText: string;
};

export function FormView({ heading, description, buttonText, successText }: FormProps) {
  const siteId = useSiteId();
  const [state, setState] = useState<"idle" | "sending" | "done" | "error">("idle");

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!siteId) return; // в редакторе отправка отключена
    const fd = new FormData(e.currentTarget);
    setState("sending");
    try {
      const res = await fetch(`/api/forms/${siteId}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: fd.get("name"),
          email: fd.get("email"),
          message: fd.get("message"),
        }),
      });
      setState(res.ok ? "done" : "error");
    } catch {
      setState("error");
    }
  }

  return (
    <section className="bg-muted px-6 py-16">
      <div className="mx-auto max-w-xl">
        {heading && (
          <h2 className="mb-2 text-center text-3xl font-semibold tracking-tight text-foreground">
            {heading}
          </h2>
        )}
        {description && (
          <p className="mb-8 text-center text-muted-foreground">{description}</p>
        )}

        {state === "done" ? (
          <p className="rounded-[var(--radius)] border border-border bg-card p-6 text-center text-card-foreground">
            {successText}
          </p>
        ) : (
          <form
            onSubmit={onSubmit}
            className="space-y-4 rounded-[var(--radius)] border border-border bg-card p-6"
          >
            <input
              name="name"
              required
              placeholder="Имя"
              className="h-10 w-full rounded-[var(--radius)] border border-border bg-background px-3 text-sm text-foreground"
            />
            <input
              name="email"
              type="email"
              required
              placeholder="Email"
              className="h-10 w-full rounded-[var(--radius)] border border-border bg-background px-3 text-sm text-foreground"
            />
            <textarea
              name="message"
              required
              rows={4}
              placeholder="Сообщение"
              className="w-full rounded-[var(--radius)] border border-border bg-background px-3 py-2 text-sm text-foreground"
            />
            {state === "error" && (
              <p className="text-sm text-destructive">Не удалось отправить. Попробуйте ещё раз.</p>
            )}
            <button
              type="submit"
              disabled={state === "sending"}
              className="inline-flex h-10 w-full items-center justify-center rounded-[var(--radius)] bg-primary font-medium text-primary-foreground hover:opacity-90 disabled:opacity-50"
            >
              {state === "sending" ? "Отправка…" : buttonText}
            </button>
          </form>
        )}
      </div>
    </section>
  );
}

export const formBlock: BlockDefinition = {
  type: "Form",
  label: "Форма обратной связи",
  category: "interactive",
  view: FormView,
  config: {
    label: "Форма обратной связи",
    fields: {
      heading: { type: "text", label: "Заголовок" },
      description: { type: "textarea", label: "Описание" },
      buttonText: { type: "text", label: "Кнопка (текст)" },
      successText: { type: "text", label: "Сообщение после отправки" },
    },
    defaultProps: {
      heading: "Свяжитесь с нами",
      description: "Оставьте заявку — ответим в ближайшее время.",
      buttonText: "Отправить",
      successText: "Спасибо! Заявка отправлена.",
    },
    render: (props) => <FormView {...(props as unknown as FormProps)} />,
  },
};
