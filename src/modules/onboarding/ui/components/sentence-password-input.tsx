import { EyeIcon, EyeOffIcon } from "lucide-react"
import { useTranslations } from "next-intl"
import { Button } from "@/components/ui/button"
import { SentenceNameInput } from "@/modules/onboarding/ui/components/sentence-name-input"

type SentencePasswordInputProps = Omit<
  React.ComponentProps<typeof SentenceNameInput>,
  "type"
> & {
  after: string
  isVisible: boolean
  onToggle: () => void
}

const MASK_CHARACTER = "•"

export function SentencePasswordInput({
  currentValue,
  after,
  isVisible,
  onToggle,
  ...props
}: SentencePasswordInputProps) {
  const t = useTranslations("common.password")

  return (
    <span className="flex max-w-full min-w-0 items-baseline gap-1 max-sm:text-[1.7rem]">
      <SentenceNameInput
        type={isVisible ? "text" : "password"}
        autoComplete="off"
        autoCapitalize="none"
        spellCheck={false}
        currentValue={
          isVisible ? currentValue : MASK_CHARACTER.repeat(currentValue.length)
        }
        {...props}
      />
      <span aria-hidden="true" className="-ml-1">
        {after}
      </span>
      {currentValue && (
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="self-center rounded-md"
          aria-label={isVisible ? t("hide") : t("show")}
          onMouseDown={(event) => event.preventDefault()}
          onClick={onToggle}
        >
          {isVisible ? <EyeOffIcon /> : <EyeIcon />}
        </Button>
      )}
    </span>
  )
}
