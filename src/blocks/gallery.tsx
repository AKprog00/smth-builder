/* eslint-disable @next/next/no-img-element */
import { WIDTH_FIELD_OPTIONS } from "@/lib/types";
import { cn } from "@/lib/utils";

import type { BlockDefinition } from "./types";

export type GalleryImage = { url: string; alt: string; caption: string };

export type GalleryProps = {
  layout: "single" | "grid";
  columns: number;
  images: GalleryImage[];
};

export function GalleryView({ layout, columns, images }: GalleryProps) {
  const list = images ?? [];
  const cols = Math.min(Math.max(columns || 3, 1), 4);
  const gridCols = {
    1: "grid-cols-1",
    2: "grid-cols-1 sm:grid-cols-2",
    3: "grid-cols-1 sm:grid-cols-2 md:grid-cols-3",
    4: "grid-cols-2 md:grid-cols-4",
  }[cols];

  return (
    <section className="bg-background px-6 py-16">
      <div className="mx-auto max-w-5xl">
        <div
          className={cn(
            "grid gap-4",
            layout === "single" ? "grid-cols-1" : gridCols,
          )}
        >
          {(layout === "single" ? list.slice(0, 1) : list).map((img, i) => (
            <figure key={i} className="overflow-hidden rounded-[var(--radius)] border border-border">
              {img.url ? (
                <img
                  src={img.url}
                  alt={img.alt || ""}
                  className="aspect-[4/3] w-full object-cover"
                />
              ) : (
                <div className="flex aspect-[4/3] items-center justify-center bg-muted text-sm text-muted-foreground">
                  Изображение
                </div>
              )}
              {img.caption && (
                <figcaption className="px-3 py-2 text-sm text-muted-foreground">
                  {img.caption}
                </figcaption>
              )}
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}

export const galleryBlock: BlockDefinition = {
  type: "Gallery",
  label: "Изображение / Галерея",
  category: "media",
  view: GalleryView,
  config: {
    label: "Изображение / Галерея",
    fields: {
      layout: {
        type: "radio",
        label: "Режим",
        options: [
          { label: "Одно изображение", value: "single" },
          { label: "Сетка", value: "grid" },
        ],
      },
      columns: { type: "number", label: "Колонок (для сетки)", min: 1, max: 4 },
      images: {
        type: "array",
        label: "Изображения",
        getItemSummary: (item: GalleryImage, i) =>
          item?.caption || item?.alt || `Изображение ${(i ?? 0) + 1}`,
        arrayFields: {
          url: { type: "text", label: "URL" },
          alt: { type: "text", label: "Alt-текст" },
          caption: { type: "text", label: "Подпись" },
        },
        defaultItemProps: { url: "", alt: "", caption: "" },
      },
      width: { type: "select", label: "Ширина", options: WIDTH_FIELD_OPTIONS },
    },
    defaultProps: {
      layout: "grid",
      columns: 3,
      width: "full",
      images: [
        { url: "", alt: "", caption: "Подпись 1" },
        { url: "", alt: "", caption: "Подпись 2" },
        { url: "", alt: "", caption: "Подпись 3" },
      ],
    },
    render: (props) => <GalleryView {...(props as unknown as GalleryProps)} />,
  },
};
