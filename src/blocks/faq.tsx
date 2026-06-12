import { FaqView, type FaqProps } from "./faq-view";
import type { BlockDefinition } from "./types";

export { FaqView } from "./faq-view";
export type { FaqItem, FaqProps } from "./faq-view";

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
        getItemSummary: (i: FaqProps["items"][number]) => i?.question || "Вопрос",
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
