import { useId } from "react"
import type { Locale } from "@/lib/i18n/config"
import { cn } from "@/lib/utils"

function UnitedKingdomFlag() {
  const clipId = useId()

  return (
    <>
      <clipPath id={clipId}>
        <path d="M30 15H60V30ZM30 15V30H0ZM30 15H0V0ZM30 15V0H60Z" />
      </clipPath>
      <path fill="#012169" d="M0 0H60V30H0Z" />
      <path stroke="#fff" strokeWidth="6" d="M0 0L60 30M60 0L0 30" />
      <path
        stroke="#c8102e"
        strokeWidth="4"
        clipPath={`url(#${clipId})`}
        d="M0 0L60 30M60 0L0 30"
      />
      <path stroke="#fff" strokeWidth="10" d="M30 0V30M0 15H60" />
      <path stroke="#c8102e" strokeWidth="6" d="M30 0V30M0 15H60" />
    </>
  )
}

function FranceFlag() {
  return (
    <>
      <path fill="#fff" d="M0 0H60V30H0Z" />
      <path fill="#000091" d="M10 0H23.5V30H10Z" />
      <path fill="#e1000f" d="M36.5 0H50V30H36.5Z" />
    </>
  )
}

const LOCALE_FLAGS: Record<Locale, () => React.ReactNode> = {
  en: UnitedKingdomFlag,
  fr: FranceFlag,
}

type FlagIconProps = {
  locale: Locale
  className?: string
}

export function FlagIcon({ locale, className }: FlagIconProps) {
  const Flag = LOCALE_FLAGS[locale]

  return (
    <svg
      viewBox="10 0 40 30"
      aria-hidden="true"
      className={cn(
        "h-3.5 w-auto shrink-0 rounded-[2px] ring-1 ring-foreground/10",
        className
      )}
    >
      <Flag />
    </svg>
  )
}
