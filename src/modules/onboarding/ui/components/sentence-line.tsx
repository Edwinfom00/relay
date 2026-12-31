import { Field } from "@/components/ui/field"

type SentenceLineProps = {
  before: string
  after: string
  delayMs: number
  isInvalid?: boolean
  error?: React.ReactNode
  children: React.ReactNode
}

export function SentenceLine({
  before,
  after,
  delayMs,
  isInvalid,
  error,
  children,
}: SentenceLineProps) {
  return (
    <Field
      data-invalid={isInvalid}
      className="items-center gap-1 *:w-auto motion-safe:animate-in motion-safe:duration-700 motion-safe:fill-mode-both motion-safe:fade-in motion-safe:slide-in-from-bottom-8"
      style={{ animationDelay: `${delayMs}ms` }}
    >
      <div className="site-title flex max-w-full flex-wrap items-baseline justify-center gap-x-[0.24em] text-foreground">
        <span aria-hidden="true">{before}</span>
        <span className="flex max-w-full min-w-0 items-baseline">
          {children}
          <span aria-hidden="true" className="whitespace-pre">
            {after}
          </span>
        </span>
      </div>
      {error}
    </Field>
  )
}
