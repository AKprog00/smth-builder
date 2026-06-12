import type { BlockDefinition } from "./types";

// --- Spacer: управляемый вертикальный отступ ---

export type SpacerProps = { size: "sm" | "md" | "lg" | "xl" };

const SPACER_HEIGHTS: Record<SpacerProps["size"], string> = {
  sm: "h-6",
  md: "h-12",
  lg: "h-20",
  xl: "h-32",
};

export function SpacerView({ size }: SpacerProps) {
  return <div className={SPACER_HEIGHTS[size] ?? SPACER_HEIGHTS.md} />;
}

export const spacerBlock: BlockDefinition = {
  type: "Spacer",
  label: "Отступ (Spacer)",
  category: "layout",
  view: SpacerView,
  config: {
    label: "Отступ (Spacer)",
    fields: {
      size: {
        type: "select",
        label: "Размер",
        options: [
          { label: "Маленький", value: "sm" },
          { label: "Средний", value: "md" },
          { label: "Большой", value: "lg" },
          { label: "Очень большой", value: "xl" },
        ],
      },
    },
    defaultProps: { size: "md" },
    render: (props) => <SpacerView {...(props as unknown as SpacerProps)} />,
  },
};

// --- Divider: горизонтальный разделитель ---

export function DividerView() {
  return (
    <div className="bg-background px-6">
      <hr className="mx-auto max-w-5xl border-border" />
    </div>
  );
}

export const dividerBlock: BlockDefinition = {
  type: "Divider",
  label: "Разделитель (Divider)",
  category: "layout",
  view: DividerView,
  config: {
    label: "Разделитель (Divider)",
    fields: {},
    defaultProps: {},
    render: () => <DividerView />,
  },
};
