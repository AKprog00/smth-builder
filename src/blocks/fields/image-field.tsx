import { ImageUploadField } from "@/components/media/image-upload-field";
import { useSiteId } from "@/components/site-context";

/** Внутренний компонент: подставляет endpoint загрузки из siteId редактора. */
function BlockImageField({
  value,
  onChange,
}: {
  value: string;
  onChange: (v: string) => void;
}) {
  const siteId = useSiteId();
  // Без siteId (теоретически) грузить некуда — остаётся ручной ввод URL.
  const endpoint = siteId ? `/api/media/${siteId}` : "";
  return (
    <ImageUploadField value={value ?? ""} onChange={onChange} endpoint={endpoint} />
  );
}

/**
 * Кастомное поле Puck «картинка»: загрузка файла в хранилище сайта или ручной
 * URL. Заменяет обычное `type: "text"` для изображений в блоках.
 */
export function imageField(label: string) {
  return {
    type: "custom" as const,
    label,
    render: ({
      value,
      onChange,
    }: {
      value: string;
      onChange: (v: string) => void;
    }) => <BlockImageField value={value} onChange={onChange} />,
  };
}
