"use client";

import { SlidersHorizontal } from "lucide-react";
import { useState } from "react";

import { Button } from "@/shared/components/button";
import { Sheet } from "@/shared/components/sheet";
import { Tabs } from "@/shared/components/tabs";
import { typeOptions, yearOptions } from "@/shared/constants/filters";
import type { DiscoverFilters } from "@/shared/types";

type FilterSheetProps = {
  filters: DiscoverFilters;
  onChange: (nextFilters: DiscoverFilters) => void;
  genreOptions: readonly string[];
};

export function FilterSheet({ filters, onChange, genreOptions }: FilterSheetProps) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <Button variant="secondary" size="sm" onClick={() => setOpen(true)}>
        <SlidersHorizontal className="mr-2 h-4 w-4" />
        Filters
      </Button>
      <Sheet open={open} onClose={() => setOpen(false)} title="Refine discover">
        <div className="space-y-6">
          <div className="space-y-3">
            <p className="eyebrow">Type</p>
            <Tabs
              items={[...typeOptions]}
              value={filters.type}
              onChange={(value) => onChange({ ...filters, type: value })}
            />
          </div>
          <div className="space-y-3">
            <p className="eyebrow">Genre</p>
            <div className="grid grid-cols-2 gap-2">
              {genreOptions.map((genre) => (
                <button
                  key={genre}
                  type="button"
                  onClick={() => onChange({ ...filters, genre })}
                  className={`touch-target rounded-[18px] border px-4 py-3 text-left text-sm font-medium transition-[background-color,border-color,color] duration-200 ${
                    filters.genre === genre
                      ? "border-accent/30 bg-accentContainer text-onAccentContainer"
                      : "border-outline bg-surfaceContainerLow text-onSurfaceVariant hover:text-onSurface"
                  }`}
                >
                  {genre}
                </button>
              ))}
            </div>
          </div>
          <div className="space-y-3">
            <p className="eyebrow">Release year</p>
            <div className="grid grid-cols-2 gap-2">
              {yearOptions.map((year) => (
                <button
                  key={year}
                  type="button"
                  onClick={() => onChange({ ...filters, year })}
                  className={`touch-target rounded-[18px] border px-4 py-3 text-left text-sm font-medium transition-[background-color,border-color,color] duration-200 ${
                    filters.year === year
                      ? "border-accent/30 bg-accentContainer text-onAccentContainer"
                      : "border-outline bg-surfaceContainerLow text-onSurfaceVariant hover:text-onSurface"
                  }`}
                >
                  {year}
                </button>
              ))}
            </div>
          </div>
        </div>
      </Sheet>
    </>
  );
}
