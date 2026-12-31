import { cn } from "@/lib/utils"
import { CODE_ROLLER_DIGITS } from "@/modules/auth/constants/scenes"

type CodeRollerProps = {
  digit?: string
  restDigit: number
  isStamped: boolean
}

export function CodeRoller({ digit, restDigit, isStamped }: CodeRollerProps) {
  const isSet = digit !== undefined
  const position = isSet ? Number(digit) : restDigit

  return (
    <div className="relative h-[calc(var(--roller-cell)*3)] overflow-hidden rounded-md bg-background">
      <div
        className={cn(
          "absolute inset-x-0 top-(--roller-cell) h-(--roller-cell) origin-bottom bg-secondary transition-[scale] duration-300 ease-out motion-reduce:transition-none",
          isSet ? "scale-y-100" : "scale-y-0"
        )}
      />
      <div
        className="transition-[translate] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none"
        style={{ translate: `0 calc(var(--roller-cell) * ${-position})` }}
      >
        {CODE_ROLLER_DIGITS.map((value, index) => {
          const isCentered = index === position + 1
          return (
            <span
              key={index}
              className={cn(
                "flex h-(--roller-cell) items-center justify-center font-heading text-[clamp(2.5rem,4vw,4.25rem)] leading-none transition-[color,opacity] duration-300 motion-reduce:transition-none",
                isCentered && isSet
                  ? "text-secondary-foreground"
                  : "text-foreground/25",
                isStamped && !isCentered && "opacity-0"
              )}
            >
              {value}
            </span>
          )
        })}
      </div>
    </div>
  )
}
