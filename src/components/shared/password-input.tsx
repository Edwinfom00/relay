"use client"

import { EyeIcon, EyeOffIcon } from "lucide-react"
import { useTranslations } from "next-intl"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from "@/components/ui/input-group"

type PasswordInputProps = Omit<React.ComponentProps<"input">, "type"> & {
  isVisible: boolean
  onVisibleChange: (isVisible: boolean) => void
}

export function PasswordInput({
  isVisible,
  onVisibleChange,
  disabled,
  ...props
}: PasswordInputProps) {
  const t = useTranslations("common.password")

  return (
    <InputGroup className="h-10 rounded-md">
      <InputGroupInput
        type={isVisible ? "text" : "password"}
        disabled={disabled}
        {...props}
      />
      <InputGroupAddon align="inline-end">
        <InputGroupButton
          size="icon-xs"
          aria-label={isVisible ? t("hide") : t("show")}
          disabled={disabled}
          onMouseDown={(event) => event.preventDefault()}
          onClick={() => onVisibleChange(!isVisible)}
        >
          {isVisible ? <EyeOffIcon /> : <EyeIcon />}
        </InputGroupButton>
      </InputGroupAddon>
    </InputGroup>
  )
}
