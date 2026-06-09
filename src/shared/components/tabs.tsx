import { cn } from "@/shared/lib/utils";

type TabsProps<T extends string> = {
  items: { label: string; value: T }[];
  value: T;
  onChange: (value: T) => void;
};

export function Tabs<T extends string>({ items, value, onChange }: TabsProps<T>) {
  return (
    <div className="inline-flex flex-wrap gap-1 rounded-full border border-outline bg-surfaceContainerLow p-1">
      {items.map((item) => (
        <button
          key={item.value}
          type="button"
          onClick={() => onChange(item.value)}
          className={cn(
            "touch-target rounded-full px-4 py-2 text-sm font-medium transition-[background-color,color] duration-200",
            value === item.value
              ? "bg-accentContainer text-onAccentContainer"
              : "text-onSurfaceVariant hover:text-onSurface"
          )}
        >
          {item.label}
        </button>
      ))}
    </div>
  );
}
