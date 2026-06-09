"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { z } from "zod";

import { reviewsService } from "@/features/reviews/services/review-service";
import { Button } from "@/shared/components/button";
import { queryKeys } from "@/shared/constants/query-keys";
import type { Title } from "@/shared/types";
import { useToastStore } from "@/stores/toast-store";

const reviewSchema = z.object({
  content: z.string().min(24, "Write a more substantial note"),
  rating: z.coerce.number().min(0.5).max(5).multipleOf(0.5),
  isSpoiler: z.boolean()
});

type ReviewFormValues = z.infer<typeof reviewSchema>;

type ReviewFormProps = {
  title: Title;
};

const labelClass = "text-sm font-medium text-onSurface";
const inputClass =
  "w-full rounded-[18px] border border-outline bg-surfaceContainerLow px-4 py-3 text-[15px] text-onSurface outline-none transition-[border-color,background-color,box-shadow] duration-200 focus:border-accent focus:bg-surfaceContainer";

export function ReviewForm({ title }: ReviewFormProps) {
  const pushToast = useToastStore((state) => state.pushToast);
  const queryClient = useQueryClient();
  const form = useForm<ReviewFormValues>({
    resolver: zodResolver(reviewSchema),
    defaultValues: {
      content: "",
      rating: 4,
      isSpoiler: false
    }
  });

  const mutation = useMutation({
    mutationFn: (values: ReviewFormValues) =>
      reviewsService.createReview({
        tmdbId: title.tmdbId,
        kind: title.kind,
        draft: values
      }),
    onSuccess: async () => {
      form.reset();
      await queryClient.invalidateQueries({
        queryKey: queryKeys.reviews.byTitle(
          title.tmdbId,
          title.kind === "movie" ? "MOVIE" : "TV"
        )
      });
      pushToast({
        title: "Review saved",
        description: "Your review was persisted through the backend API.",
        variant: "success"
      });
    },
    onError: () => {
      pushToast({
        title: "Review failed",
        description: "The review could not be submitted. Check the API connection and try again.",
        variant: "error"
      });
    }
  });

  return (
    <form
      onSubmit={form.handleSubmit((values) => mutation.mutate(values))}
      className="surface-card space-y-5 p-5 sm:p-6"
    >
      <div className="space-y-2">
        <h3 className="font-display text-[1.5rem] font-semibold text-onSurface">Write a review</h3>
      </div>
      <div className="space-y-2">
        {/* <label className={labelClass}>Review</label> */}
        <textarea
          {...form.register("content")}
          rows={5}
          className={inputClass}
          placeholder="What stuck with you?"
        />
        <p className="text-xs text-[#FFB9B9]">{form.formState.errors.content?.message}</p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <label className={labelClass}>Rating</label>
          <select {...form.register("rating")} className={`${inputClass} h-12 py-0`}>
            {[0.5, 1, 1.5, 2, 2.5, 3, 3.5, 4, 4.5, 5].map((value) => (
              <option key={value} value={value} className="bg-background text-onSurface">
                {value}
              </option>
            ))}
          </select>
        </div>
        <label className="surface-card-subtle flex items-center gap-3 px-4 py-3">
          <input type="checkbox" {...form.register("isSpoiler")} className="h-4 w-4 accent-[#7D8CA3]" />
          <span className="text-sm text-onSurfaceVariant">Contains spoilers</span>
        </label>
      </div>
      <Button type="submit" disabled={mutation.isPending}>
        {mutation.isPending ? "Saving..." : "Publish review"}
      </Button>
    </form>
  );
}
