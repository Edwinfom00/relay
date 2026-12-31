import type { MailProvider } from "@/components/shared/mail-provider-icon"

const ENVELOPE_FILLS: Record<MailProvider, string> = {
  gmail: "fill-[#ea4335]",
  outlook: "fill-[#0072c6]",
  yahoo: "fill-[#5f01d1] dark:fill-[#a066ff]",
  imap: "fill-foreground",
}

type EnvelopeGlyphProps = {
  provider: MailProvider
}

export function EnvelopeGlyph({ provider }: EnvelopeGlyphProps) {
  return (
    <>
      <rect
        x="-22"
        y="-15"
        width="44"
        height="30"
        rx="3"
        className={ENVELOPE_FILLS[provider]}
      />
      <path
        d="M-19 -11L0 4L19 -11"
        className="fill-none stroke-background"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </>
  )
}
