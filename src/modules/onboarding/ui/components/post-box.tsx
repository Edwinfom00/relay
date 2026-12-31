import { EnvelopeGlyph } from "@/components/shared/envelope-glyph"
import type { MailProvider } from "@/components/shared/mail-provider-icon"

type PostBoxProps = {
  number: number
  provider?: MailProvider
  opensAfterSeconds?: number
}

function PostBoxDoor({ number }: Pick<PostBoxProps, "number">) {
  return (
    <>
      <span className="text-xs font-medium tabular-nums">{number}</span>
      <svg viewBox="0 0 10 16" className="h-4 self-end fill-showcase">
        <circle cx="5" cy="5" r="4" />
        <path d="M5 4L8 16H2Z" />
      </svg>
    </>
  )
}

const DOOR_CLASS_NAME =
  "flex flex-col justify-between rounded-[4px] bg-showcase-raised p-3"

export function PostBox({ number, provider, opensAfterSeconds }: PostBoxProps) {
  if (!provider) {
    return (
      <div className={DOOR_CLASS_NAME}>
        <PostBoxDoor number={number} />
      </div>
    )
  }

  return (
    <div className="relative perspective-midrange">
      <div className="absolute inset-px flex items-center justify-center rounded-[4px] bg-background">
        <svg viewBox="-24 -17 48 34" className="w-1/2">
          <EnvelopeGlyph provider={provider} />
        </svg>
      </div>
      <div
        className={`${DOOR_CLASS_NAME} absolute inset-0 origin-left motion-safe:animate-post-box-door motion-reduce:hidden`}
        style={{ animationDelay: `${opensAfterSeconds}s` }}
      >
        <PostBoxDoor number={number} />
      </div>
    </div>
  )
}
