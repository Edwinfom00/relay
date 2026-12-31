"use client"

import { useRef } from "react"
import { useTranslations } from "next-intl"
import { useNow } from "@/hooks/use-now"
import { useCompleteProfile } from "@/modules/onboarding/hooks/use-complete-profile"
import { useTimeZoneDial } from "@/modules/onboarding/hooks/use-time-zone-dial"
import { ProfileForm } from "@/modules/onboarding/ui/components/profile-form"
import { TimeZoneDial } from "@/modules/onboarding/ui/components/time-zone-dial"
import type { CompleteProfileValues } from "@/modules/onboarding/validators/complete-profile"

type ProfileSectionProps = {
  defaultValues: CompleteProfileValues
}

export function ProfileSection({ defaultValues }: ProfileSectionProps) {
  const t = useTranslations("onboarding.profile")
  const now = useNow()
  const portalRef = useRef<HTMLDivElement>(null)
  const profile = useCompleteProfile(defaultValues)
  const dial = useTimeZoneDial({
    now,
    timeZone: profile.timeZone,
    onSelect: profile.selectTimeZone,
  })

  return (
    <>
      <div className="flex flex-1 flex-col items-center justify-center gap-6 px-5 py-6 sm:px-8">
        <h1 className="site-lead text-center text-muted-foreground motion-safe:animate-in motion-safe:duration-700 motion-safe:fade-in">
          {t("title")}
        </h1>
        <ProfileForm
          {...profile}
          now={now}
          shownTimeZone={dial.shownTimeZone}
          portalRef={portalRef}
        />
      </div>
      <div
        inert={profile.isPending}
        className="h-[clamp(15rem,42svh,34rem)] shrink-0 overflow-hidden"
      >
        <TimeZoneDial {...dial} now={now} />
      </div>
      <div ref={portalRef} />
    </>
  )
}
