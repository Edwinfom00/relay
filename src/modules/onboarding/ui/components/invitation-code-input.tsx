"use client"

import { Fragment } from "react"
import { OTPInput, type SlotProps } from "input-otp"
import {
  INVITATION_CODE_GROUP_LENGTH,
  INVITATION_CODE_LENGTH,
} from "@/lib/invitation-code"
import { cn } from "@/lib/utils"

type InvitationCodeInputProps = Omit<
  React.ComponentProps<"input">,
  "value" | "onChange" | "maxLength" | "children"
> & {
  value: string
  isPending: boolean
  onChange: (value: string) => void
  onComplete: () => void
}

type CodeBoxProps = SlotProps & {
  isInvalid: boolean
}

const DIGITS_PATTERN = "^\\d+$"

function keepDigits(text: string) {
  return text.replace(/\D/g, "")
}

function CodeBox({ char, isActive, hasFakeCaret, isInvalid }: CodeBoxProps) {
  return (
    <span
      className={cn(
        "flex h-[clamp(2.75rem,12vw,4.25rem)] w-[clamp(1.95rem,8.8vw,3.5rem)] items-center justify-center rounded-md border-2 bg-background font-heading text-[clamp(1.5rem,6.5vw,2.5rem)] leading-none tracking-normal transition-[border-color,box-shadow,translate] duration-200 motion-reduce:transition-none dark:bg-input/30",
        char && "border-secondary",
        isActive && "-translate-y-1 border-secondary ring-3 ring-ring/30",
        isInvalid && "border-destructive"
      )}
    >
      {char && (
        <span
          key={char}
          className="motion-safe:animate-in motion-safe:duration-300 motion-safe:fade-in motion-safe:zoom-in-50"
        >
          {char}
        </span>
      )}
      {hasFakeCaret && (
        <span className="h-1/2 w-0.5 animate-caret-blink bg-secondary" />
      )}
    </span>
  )
}

export function InvitationCodeInput({
  value,
  isPending,
  onChange,
  onComplete,
  "aria-invalid": ariaInvalid,
  ...props
}: InvitationCodeInputProps) {
  return (
    <OTPInput
      {...props}
      value={value}
      onChange={(nextValue) => {
        if (!isPending) onChange(nextValue)
      }}
      onComplete={onComplete}
      maxLength={INVITATION_CODE_LENGTH}
      pattern={DIGITS_PATTERN}
      pasteTransformer={keepDigits}
      readOnly={isPending}
      aria-invalid={ariaInvalid}
      containerClassName={cn(
        "flex items-center gap-1 transition-opacity sm:gap-2",
        isPending && "opacity-60"
      )}
      render={({ slots }) =>
        slots.map((slot, index) => (
          <Fragment key={index}>
            {index === INVITATION_CODE_GROUP_LENGTH && (
              <span className="h-0.5 w-2 shrink-0 rounded-full bg-foreground/40 sm:w-4" />
            )}
            <CodeBox {...slot} isInvalid={!!ariaInvalid} />
          </Fragment>
        ))
      }
    />
  )
}
