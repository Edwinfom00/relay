import {
  EnvelopeMascot,
  type MascotMood,
} from "@/components/shared/envelope-mascot"
import { FormMessage } from "@/components/shared/form-message"
import { AuthHeader } from "@/modules/auth/ui/components/auth-header"

type AuthStepFrameProps = {
  title: string
  description: React.ReactNode
  mood: MascotMood
  gaze?: number
  notice?: string
  footer?: React.ReactNode
  children?: React.ReactNode
}

export function AuthStepFrame({
  title,
  description,
  mood,
  gaze,
  notice,
  footer,
  children,
}: AuthStepFrameProps) {
  return (
    <div className="flex flex-col gap-6 motion-safe:animate-in motion-safe:duration-500 motion-safe:fade-in motion-safe:slide-in-from-bottom-3">
      <div className="flex flex-col items-start gap-4">
        <EnvelopeMascot mood={mood} gaze={gaze} />
        <AuthHeader title={title} description={description} />
      </div>
      <FormMessage message={notice} />
      {children}
      {footer}
    </div>
  )
}
