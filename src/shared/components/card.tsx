import type { HTMLAttributes } from "react";

import { cn } from "@/shared/lib/utils";

type CardProps = HTMLAttributes<HTMLDivElement> & {
  tone?: "default" | "subtle" | "glass";
};

const toneClasses = {
  default: "surface-card",
  subtle: "surface-card-subtle",
  glass: "glass-card"
} as const;

export function Card({ className, tone = "default", ...props }: CardProps) {
  return <div className={cn(toneClasses[tone], "overflow-hidden p-5", className)} {...props} />;
}
