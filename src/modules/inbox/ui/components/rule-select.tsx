"use client"

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

type RuleSelectProps<TValue extends string> = {
  label: string
  options: { value: TValue; label: string }[]
  selected: TValue
  onSelect: (value: TValue) => void
}

export function RuleSelect<TValue extends string>({
  label,
  options,
  selected,
  onSelect,
}: RuleSelectProps<TValue>) {
  return (
    <Select
      items={options}
      value={selected}
      onValueChange={(value) => value && onSelect(value)}
    >
      <SelectTrigger
        aria-label={label}
        className="app-item w-full min-w-0 rounded-md data-[size=default]:h-10"
      >
        <SelectValue />
      </SelectTrigger>
      <SelectContent
        align="start"
        alignItemWithTrigger={false}
        className="rounded-md"
      >
        {options.map(({ value, label: optionLabel }) => (
          <SelectItem key={value} value={value} className="app-item py-1.5">
            {optionLabel}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}
