import { Field } from "@/components/ui/field"
import { cn } from "@/lib/utils"

type SentenceLineProps = {
  before: string
  after?: string
  delayMs: number
  isFlowing?: boolean
  isCentered?: boolean
  isInvalid?: boolean
  error?: React.ReactNode
  children: React.ReactNode
}

export function SentenceLine({
  before,
  after,
  delayMs,
  isFlowing,
  isCentered,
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
      <div
        className={cn(
          "site-title max-w-full text-foreground",
          isFlowing
            ? "text-center"
            : "flex flex-wrap items-baseline justify-center gap-x-[0.24em]",
          isCentered && "items-center gap-y-2"
        )}
      >
        <span aria-hidden="true" className="text-center">
          {before}
        </span>
        {isFlowing ? (
          <> {children}</>
        ) : (
          <span className="flex max-w-full min-w-0 items-baseline">
            {children}
            <span aria-hidden="true" className="whitespace-pre">
              {after}
            </span>
          </span>
        )}
      </div>
      {error}
    </Field>
  )
}
