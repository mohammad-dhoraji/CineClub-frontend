import { cn } from "@/shared/lib/utils";

type GenrePillProps = {
  label: string;
  active?: boolean;
};

export function GenrePill({ label, active = false }: GenrePillProps) {
  return (
    <span
      className={cn(
        "inline-flex rounded-full border px-3 py-1.5 text-[11px] font-medium uppercase tracking-[0.16em]",
        active
          ? "border-accent/30 bg-accentContainer text-onAccentContainer"
          : "border-outline bg-surfaceContainerLow text-onSurfaceVariant"
      )}
    >
      {label}
    </span>
  );
}
