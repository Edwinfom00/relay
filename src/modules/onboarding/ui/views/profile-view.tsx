import { requireVerifiedSession } from "@/lib/session"
import { OnboardingStage } from "@/modules/onboarding/ui/components/onboarding-stage"
import { ProfileSection } from "@/modules/onboarding/ui/components/profile-section"
import { getPreferences } from "@/modules/preferences/server"

export async function ProfileView() {
  const { user } = await requireVerifiedSession()
  const preferences = await getPreferences(user.id)

  return (
    <OnboardingStage step="profile">
      <ProfileSection
        defaultValues={{
          name: user.name,
          timeZone: preferences?.timeZone ?? "",
        }}
      />
    </OnboardingStage>
  )
}
