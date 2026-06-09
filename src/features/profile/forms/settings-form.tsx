"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { queryOptions, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect } from "react";
import { useForm, useWatch } from "react-hook-form";
import { z } from "zod";

import { userService } from "@/features/profile/services/user-service";
import { Button } from "@/shared/components/button";
import { queryKeys } from "@/shared/constants/query-keys";
import { useToastStore } from "@/stores/toast-store";

const settingsSchema = z.object({
  bio: z.string().min(10),
  favoriteGenres: z.array(z.string()),
  isPrivate: z.boolean(),
  hideSpoilers: z.boolean(),
  emailNotifications: z.boolean(),
  pushNotifications: z.boolean()
});

type SettingsValues = z.infer<typeof settingsSchema>;

const labelClass = "text-sm font-medium text-onSurface";
const inputClass =
  "w-full rounded-[18px] border border-outline bg-surfaceContainerLow px-4 py-3 text-[15px] text-onSurface outline-none transition-[border-color,background-color,box-shadow] duration-200 focus:border-accent focus:bg-surfaceContainer";
const toggleClass = "surface-card-subtle flex items-center gap-3 px-4 py-3";

export function SettingsForm() {
  const pushToast = useToastStore((state) => state.pushToast);
  const queryClient = useQueryClient();
  const settingsQuery = useQuery(
    queryOptions({
      queryKey: queryKeys.users.settings,
      queryFn: ({ signal }) => userService.getProfileSettings(signal)
    })
  );

  const form = useForm<SettingsValues>({
    resolver: zodResolver(settingsSchema),
    defaultValues: {
      bio: "",
      favoriteGenres: [],
      isPrivate: false,
      hideSpoilers: true,
      emailNotifications: true,
      pushNotifications: true
    }
  });
  const favoriteGenres = useWatch({
    control: form.control,
    name: "favoriteGenres"
  });

  useEffect(() => {
    if (!settingsQuery.data) {
      return;
    }

    form.reset({
      bio: settingsQuery.data.bio,
      favoriteGenres: settingsQuery.data.favoriteGenres,
      isPrivate: settingsQuery.data.isPrivate,
      hideSpoilers: settingsQuery.data.hideSpoilers,
      emailNotifications: settingsQuery.data.emailNotifications,
      pushNotifications: settingsQuery.data.pushNotifications
    });
  }, [form, settingsQuery.data]);

  const mutation = useMutation({
    mutationFn: (values: SettingsValues) => userService.updateProfileSettings(values),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: queryKeys.users.settings }),
        queryClient.invalidateQueries({ queryKey: queryKeys.users.current })
      ]);
      pushToast({
        title: "Settings saved",
        description: "Profile preferences were saved through the backend API."
      });
    },
    onError: () => {
      pushToast({
        title: "Settings failed",
        description: "Profile preferences could not be saved.",
        variant: "error"
      });
    }
  });

  return (
    <form
      onSubmit={form.handleSubmit((values) => mutation.mutate(values))}
      className="surface-card grid gap-5 p-5 sm:p-6"
    >
      <div className="space-y-2">
        <h2 className="font-display text-[1.5rem] font-semibold text-onSurface">Preferences</h2>
        <p className="text-[15px] leading-6 text-onSurfaceVariant">
          Backed by the profile update endpoint and the stored notification preferences payload.
        </p>
      </div>
      <div className="space-y-2">
        <label className={labelClass}>Bio</label>
        <textarea {...form.register("bio")} rows={4} className={inputClass} />
      </div>
      <div className="space-y-2">
        <label className={labelClass}>Favorite genres</label>
        <input
          value={(favoriteGenres ?? []).join(", ")}
          onChange={(event) =>
            form.setValue(
              "favoriteGenres",
              event.target.value
                .split(",")
                .map((genre) => genre.trim())
                .filter(Boolean),
              { shouldDirty: true }
            )
          }
          className={`${inputClass} h-12 py-0`}
          placeholder="Drama, Thriller, Animation"
        />
      </div>
      <label className={toggleClass}>
        <input type="checkbox" {...form.register("isPrivate")} className="h-4 w-4 accent-[#7D8CA3]" />
        <span className="text-sm text-onSurfaceVariant">Keep profile private</span>
      </label>
      <label className={toggleClass}>
        <input type="checkbox" {...form.register("hideSpoilers")} className="h-4 w-4 accent-[#7D8CA3]" />
        <span className="text-sm text-onSurfaceVariant">
          Hide spoiler-marked reviews by default
        </span>
      </label>
      <label className={toggleClass}>
        <input
          type="checkbox"
          {...form.register("emailNotifications")}
          className="h-4 w-4 accent-[#7D8CA3]"
        />
        <span className="text-sm text-onSurfaceVariant">Email notifications</span>
      </label>
      <label className={toggleClass}>
        <input
          type="checkbox"
          {...form.register("pushNotifications")}
          className="h-4 w-4 accent-[#7D8CA3]"
        />
        <span className="text-sm text-onSurfaceVariant">Push notifications</span>
      </label>
      <Button
        type="submit"
        className="w-full sm:w-fit"
        disabled={mutation.isPending || settingsQuery.isPending}
      >
        {mutation.isPending ? "Saving..." : "Save preferences"}
      </Button>
    </form>
  );
}
