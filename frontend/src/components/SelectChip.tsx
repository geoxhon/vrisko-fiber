import { Chip } from "@heroui/react";

export function SelectChip({
  selected,
  onChange,
  children,
  color = "primary",
  ariaLabel,
}: {
  selected: boolean;
  onChange: (v: boolean) => void;
  children: React.ReactNode;
  color?: "primary" | "danger" | "warning" | "secondary" | "success" | "default";
  ariaLabel?: string;
}) {
  return (
    <Chip
      variant={selected ? "solid" : "flat"}
      color={selected ? color : "default"}
      radius="md"
      className="cursor-pointer select-none px-3 py-5"
      onClick={() => onChange(!selected)}
      role="button"
      aria-pressed={selected}
      aria-label={ariaLabel}
    >
      <span className="flex items-center gap-2 text-small font-medium">
        {children}
      </span>
    </Chip>
  );
}