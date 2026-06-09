"use client";

import { Search } from "lucide-react";
import { forwardRef } from "react";
import type { ChangeEvent, InputHTMLAttributes } from "react";

import { cn } from "@/shared/lib/utils";

type SearchInputProps = {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  className?: string;
  inputClassName?: string;
  ariaLabel?: string;
  autoFocus?: boolean;
  onKeyDown?: InputHTMLAttributes<HTMLInputElement>["onKeyDown"];
};

export const SearchInput = forwardRef<HTMLInputElement, SearchInputProps>(function SearchInput(
  {
    value,
    onChange,
    placeholder = "Search movies and series",
    className,
    inputClassName,
    ariaLabel,
    autoFocus,
    onKeyDown
  },
  ref
) {
  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    onChange(event.target.value);
  };

  return (
    <label
      className={cn(
        "flex h-14 items-center gap-3 rounded-[20px] border border-outline bg-surfaceContainerLow px-4 text-onSurface transition-[border-color,background-color,box-shadow] duration-200 ease-out focus-within:border-accent focus-within:bg-surfaceContainer",
        className
      )}
    >
      <Search className="h-5 w-5 text-onSurfaceVariant" />
      <input
        ref={ref}
        type="search"
        value={value}
        onChange={handleChange}
        placeholder={placeholder}
        aria-label={ariaLabel ?? placeholder}
        autoFocus={autoFocus}
        onKeyDown={onKeyDown}
        className={cn(
          "w-full bg-transparent text-[15px] text-onSurface outline-none placeholder:text-onSurfaceVariant",
          inputClassName
        )}
      />
    </label>
  );
});

SearchInput.displayName = "SearchInput";
