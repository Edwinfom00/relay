"use client"

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { cn } from "@/lib/utils"

type ComposerOption<TValue extends string> = {
  value: TValue
  label: string
  description?: string
  icon?: React.ReactNode
}

type ComposerPickerProps<TValue extends string> = {
  label: string
  placeholder: string
  placeholderIcon?: React.ReactNode
  options: ComposerOption<TValue>[]
  selected: TValue | null
  disabled: boolean
  isInvalid?: boolean
  onSelect: (value: TValue) => void
}

export function ComposerPicker<TValue extends string>({
  label,
  placeholder,
  placeholderIcon,
  options,
  selected,
  disabled,
  isInvalid = false,
  onSelect,
}: ComposerPickerProps<TValue>) {
  const option = options.find(({ value }) => value === selected)

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        type="button"
        disabled={disabled}
        aria-label={`${label}: ${option?.label ?? placeholder}`}
        className={cn(
          "app-item inline-flex h-7 max-w-56 items-center gap-1.5 rounded-md border bg-muted/40 px-2.5 outline-none transition-colors hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50 disabled:opacity-50 data-popup-open:bg-muted [&_svg]:size-3.5 [&_svg]:shrink-0",
          !option && "text-muted-foreground",
          isInvalid && "border-destructive"
        )}
      >
        <span
          key={option?.value}
          className="flex min-w-0 items-center gap-1.5 motion-safe:animate-in motion-safe:duration-200 motion-safe:fade-in motion-safe:zoom-in-95"
        >
          {option ? option.icon : placeholderIcon}
          <span className="truncate">{option?.label ?? placeholder}</span>
        </span>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        sideOffset={6}
        className="w-auto min-w-52 rounded-md p-1.5"
      >
        <DropdownMenuRadioGroup
          value={selected}
          onValueChange={(value) => {
            const next = options.find((candidate) => candidate.value === value)
            if (next) onSelect(next.value)
          }}
        >
          {options.map(({ value, label: optionLabel, description, icon }) => (
            <DropdownMenuRadioItem
              key={value}
              value={value}
              closeOnClick
              className="gap-2.5 px-2 py-2"
            >
              {icon}
              <span className="flex min-w-0 flex-col">
                <span className="app-item">{optionLabel}</span>
                {description && (
                  <span className="app-meta text-muted-foreground">
                    {description}
                  </span>
                )}
              </span>
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
