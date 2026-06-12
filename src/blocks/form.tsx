import { FormView, type FormProps } from "./form-view";
import type { BlockDefinition } from "./types";

export { FormView } from "./form-view";
export type { FormProps } from "./form-view";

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
