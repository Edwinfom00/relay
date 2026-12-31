import {
  LOGO_MARK_PATH,
  LOGO_WORDMARK_PATH,
} from "@/components/shared/logo-paths"
import {
  MailProviderIcon,
  type MailProvider,
} from "@/components/shared/mail-provider-icon"
import type { DrawerEnvelopeKind } from "@/modules/onboarding/constants/mail-drawer"

type DrawerEnvelopeProps = {
  kind: DrawerEnvelopeKind
  provider: MailProvider
}

const BODY = { x: 2, y: 2, width: 296, height: 196, rx: 10 }

const FLAP_PATH = "M7 5H293L160 103Q150 110 140 103Z"

const FOLDS_PATH = "M7 5L140 103Q150 110 160 103L293 5"

const LOGO_TRANSFORM = "translate(92 125) scale(1.22)"

const ADDRESS_LINES = [
  { x: 100, y: 157, width: 100 },
  { x: 118, y: 170, width: 64 },
]

type ArtworkProps = Pick<DrawerEnvelopeProps, "provider">

function AddressLines({ className }: { className: string }) {
  return ADDRESS_LINES.map((line) => (
    <rect key={line.y} {...line} height="6" rx="3" className={className} />
  ))
}

function OlderArtwork({ provider }: ArtworkProps) {
  return (
    <>
      <rect
        {...BODY}
        strokeWidth="2.5"
        className="fill-muted stroke-muted-foreground"
      />
      <path d={FLAP_PATH} className="fill-foreground/10" />
      <path
        d={FOLDS_PATH}
        strokeWidth="2.5"
        className="fill-none stroke-muted-foreground"
      />
      <circle cx="150" cy="102" r="36" className="fill-muted" />
      <MailProviderIcon
        provider={provider}
        x="124"
        y="76"
        width="52"
        height="52"
        className="opacity-50 grayscale"
      />
      <AddressLines className="fill-muted-foreground/50" />
    </>
  )
}

function RelayArtwork() {
  return (
    <>
      <rect
        {...BODY}
        strokeWidth="4"
        className="fill-mascot stroke-background"
      />
      <path d={FLAP_PATH} className="fill-mascot-shade" />
      <circle cx="150" cy="98" r="19" className="fill-mascot-paper" />
      <path
        d="M150 87A6.4 6.4 0 0 1 153.2 98.8L155.2 108H144.8L146.8 98.8A6.4 6.4 0 0 1 150 87Z"
        className="fill-mascot-ink"
      />
      <g transform={LOGO_TRANSFORM} className="fill-white">
        <path d={LOGO_MARK_PATH} />
        <path d={LOGO_WORDMARK_PATH} />
      </g>
    </>
  )
}

function ProviderArtwork({ provider }: ArtworkProps) {
  return (
    <>
      <rect {...BODY} strokeWidth="2.5" className="fill-white stroke-black/35" />
      <path d={FLAP_PATH} className="fill-black/8" />
      <path
        d={FOLDS_PATH}
        strokeWidth="2.5"
        className="fill-none stroke-black/35"
      />
      <rect
        x="9"
        y="9"
        width="282"
        height="182"
        rx="5"
        strokeWidth="9"
        strokeDasharray="18 13"
        className="fill-none stroke-secondary"
      />
      <circle cx="150" cy="100" r="47" className="fill-white" />
      <MailProviderIcon
        provider={provider}
        x="112"
        y="62"
        width="76"
        height="76"
        className="text-black"
      />
      <AddressLines className="fill-black/25" />
    </>
  )
}

export function DrawerEnvelope({ kind, provider }: DrawerEnvelopeProps) {
  if (kind === "older") return <OlderArtwork provider={provider} />
  if (kind === "relay") return <RelayArtwork />
  return <ProviderArtwork provider={provider} />
}
