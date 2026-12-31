import type { MailProvider } from "@/components/shared/mail-provider-icon"
import { cn } from "@/lib/utils"
import {
  LETTER_STEP_MS,
} from "@/modules/onboarding/constants/mail-drawer"
import type { DrawerEnvelopeKind } from "@/lib/sorting-line"
import { DrawerEnvelope } from "@/components/shared/drawer-envelope"

type DrawerLetterProps = {
  kind: DrawerEnvelopeKind
  provider: MailProvider
  position: number
  tilt: number
  offsetPercent: number
  isWideOnly: boolean
  isSunk?: boolean
  isRiffling: boolean
}

const SUNK_PERCENT = 130

export function DrawerLetter({
  kind,
  provider,
  position,
  tilt,
  offsetPercent,
  isWideOnly,
  isSunk = false,
  isRiffling,
}: DrawerLetterProps) {
  const delayMs = position * LETTER_STEP_MS

  return (
    <span
      className={cn(
        "relative h-full min-w-0 flex-1",
        isWideOnly && "max-sm:hidden"
      )}
    >
      <span
        className="absolute bottom-0 left-0 w-[clamp(6.5rem,min(17vw,39svh-7rem),20rem)] transition-[translate] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none"
        style={{
          translate: `0 ${isSunk ? SUNK_PERCENT : offsetPercent}%`,
          transitionDelay: `${delayMs}ms`,
        }}
      >
        <span
          className={cn(
            "block",
            isRiffling
              ? "motion-safe:animate-letter-riffle"
              : "motion-safe:animate-letter-file"
          )}
          style={{ animationDelay: `${delayMs}ms` }}
        >
          <svg
            viewBox="0 0 300 200"
            className="pointer-events-auto block w-full transition-[translate] duration-300 ease-out hover:-translate-y-4 motion-reduce:transition-none"
            style={{ rotate: `${tilt}deg` }}
          >
            <DrawerEnvelope kind={kind} provider={provider} />
          </svg>
        </span>
      </span>
    </span>
  )
}
