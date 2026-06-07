import  { Tooltip, Chip } from "@heroui/react";

export function BetaBadge() {
  return (
    <Tooltip
      content="Οι πληροφορίες που παρέχονται ενδέχεται να μην είναι ακριβείς"
      offset={6}
      placement="bottom"
      closeDelay={50}
    >
      <Chip
        // small, premium, unobtrusive
        size="sm"
        variant="flat"
        color="primary"
        radius="full"
        className={[
          "h-5 px-2",                     // micro height + tight padding
          "uppercase tracking-wider",     // micro typography
          "text-[10px] font-semibold",    // crisp, compact text
          "bg-primary/10 text-primary",   // subtle glassy tint
          "border border-primary/25",     // hairline border for definition
          "shadow-[0_1px_0_rgba(0,0,0,0.04)]", // gentle top shadow
          "backdrop-blur supports-[backdrop-filter]:backdrop-blur", // frosted feel
          "cursor-default align-[0.15em]" // baseline alignment with brand text
        ].join(" ")}
        
      >
        Beta
      </Chip>
    </Tooltip>
  );
}