import { Fragment } from "react"
import { cn } from "@/lib/utils"

type SentenceChoiceOption<TValue extends string> = {
  value: TValue
  label: string
  textAfter: string
  lang?: string
}

type SentenceChoiceProps<TValue extends string> = {
  label: string
  options: SentenceChoiceOption<TValue>[]
  selected: TValue
  disabled: boolean
  isBusy?: boolean
  onSelect: (value: TValue) => void
}

const LEADING_PUNCTUATION = /^\S*/

export function SentenceChoice<TValue extends string>({
  label,
  options,
  selected,
  disabled,
  isBusy,
  onSelect,
}: SentenceChoiceProps<TValue>) {
  return (
    <span role="group" aria-label={label} aria-busy={isBusy}>
      {options.map(({ value, label: optionLabel, textAfter, lang }) => {
        const isSelected = value === selected
        const [punctuation] = textAfter.match(LEADING_PUNCTUATION) ?? [""]
        return (
          <Fragment key={value}>
            <span className="whitespace-nowrap">
              <button
                type="button"
                lang={lang}
                aria-pressed={isSelected}
                disabled={disabled}
                onClick={() => onSelect(value)}
                className={cn(
                  "relative rounded-sm outline-none transition-colors duration-300 focus-visible:ring-3 focus-visible:ring-ring/50 disabled:opacity-60",
                  isSelected
                    ? "text-secondary dark:text-foreground"
                    : "text-muted-foreground/60 hover:text-foreground"
                )}
              >
                {optionLabel}
                <span
                  aria-hidden="true"
                  className={cn(
                    "absolute inset-x-0 -bottom-0.5 h-0.5 origin-left rounded-full bg-secondary transition-transform duration-500 ease-out motion-reduce:transition-none",
                    isSelected ? "scale-x-100" : "scale-x-0"
                  )}
                />
              </button>
              {punctuation}
            </span>
            {textAfter.slice(punctuation.length)}
          </Fragment>
        )
      })}
    </span>
  )
}
