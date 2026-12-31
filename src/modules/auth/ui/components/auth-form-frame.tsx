"use client"

import { FormMessage } from "@/components/shared/form-message"
import type { MascotMood } from "@/modules/auth/@types"
import { AuthHeader } from "@/modules/auth/ui/components/auth-header"
import { EnvelopeMascot } from "@/modules/auth/ui/components/envelope-mascot"
import { SocialSignInButtons } from "@/modules/auth/ui/components/social-sign-in-buttons"

type AuthFormFrameProps = {
  title: string
  description: string
  mood: MascotMood
  gaze: number
  notice?: string
  footer: React.ReactNode
  children: React.ReactNode
}

export function AuthFormFrame({
  title,
  description,
  mood,
  gaze,
  notice,
  footer,
  children,
}: AuthFormFrameProps) {
  return (
    <div className="flex flex-col gap-6 motion-safe:animate-in motion-safe:duration-500 motion-safe:fade-in motion-safe:slide-in-from-bottom-3">
      <div className="flex flex-col items-start gap-4">
        <EnvelopeMascot mood={mood} gaze={gaze} />
        <AuthHeader title={title} description={description} />
      </div>
      <FormMessage message={notice} />
      <SocialSignInButtons />
      {children}
      {footer}
    </div>
  )
}
