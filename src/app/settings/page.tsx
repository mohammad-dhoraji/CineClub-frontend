import { SettingsForm } from "@/features/profile/forms/settings-form";
import { PageHero } from "@/shared/components/page-hero";

export default function SettingsPage() {
  return (
    <div className="space-y-8">
      <PageHero
        eyebrow="Settings"
        title="Profile preferences and notification behavior."
        description="Settings are backed by the profile update API and stored notification preferences."
      />
      <SettingsForm />
    </div>
  );
}
