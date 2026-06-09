"use client";

import { cloneElement, forwardRef, isValidElement } from "react";
import type { ButtonHTMLAttributes, ReactElement, ReactNode } from "react";

import { cn } from "@/shared/lib/utils";

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "secondary" | "ghost" | "danger";
  size?: "sm" | "md" | "lg";
  asChild?: boolean;
  children: ReactNode;
};

const buttonVariants = {
  primary:
    "border border-white/10 bg-primary text-onPrimary hover:bg-white hover:text-onPrimary",
  secondary:
    "border border-outline bg-surfaceContainerHigh text-onSurface hover:border-white/8 hover:bg-surfaceContainerHighest",
  ghost: "border border-transparent bg-transparent text-onSurfaceVariant hover:bg-white/4 hover:text-onSurface",
  danger:
    "border border-danger/15 bg-danger/10 text-[#FFB9B9] hover:border-danger/25 hover:bg-danger/14"
} as const;

const buttonSizes = {
  sm: "h-10 px-4 text-sm",
  md: "h-11 px-5 text-[15px]",
  lg: "h-[52px] px-6 text-[15px]"
} as const;

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { className, variant = "primary", size = "md", asChild = false, children, ...props },
  ref
) {
  const classes = cn(
    "touch-target inline-flex items-center justify-center rounded-full font-medium transition-[background-color,border-color,color,transform,opacity] duration-200 ease-out active:scale-[0.985] disabled:pointer-events-none disabled:opacity-50",
    buttonVariants[variant],
    buttonSizes[size],
    className
  );

  if (asChild && isValidElement(children)) {
    return cloneElement(children as ReactElement<{ className?: string }>, {
      className: cn(classes, (children as ReactElement<{ className?: string }>).props.className)
    });
  }

  return (
    <button ref={ref} className={classes} {...props}>
      {children}
    </button>
  );
});
