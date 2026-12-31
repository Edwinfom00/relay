"use client"

import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"

type FilterChip<TValue extends string> = {
  value: TValue
  label: string
  icon?: React.ReactNode
}

type FilterChipsProps<TValue extends string> = {
  label: string
  chips: FilterChip<TValue>[]
  selected: TValue
  onSelect: (selected: TValue) => void
}

export function FilterChips<TValue extends string>({
  label,
  chips,
  selected,
  onSelect,
}: FilterChipsProps<TValue>) {
  return (
    <ToggleGroup
      variant="outline"
      aria-label={label}
      value={[selected]}
      className="w-full flex-wrap gap-2"
      onValueChange={(values) => {
        const next = chips.find(({ value }) => values.includes(value))
        if (next) onSelect(next.value)
      }}
    >
      {chips.map(({ value, label: chipLabel, icon }) => (
        <ToggleGroupItem
          key={value}
          value={value}
          className="app-item h-9 max-w-full shrink gap-2 rounded-md px-3 text-muted-foreground aria-pressed:border-secondary aria-pressed:bg-secondary aria-pressed:text-secondary-foreground"
        >
          {icon}
          <span className="truncate">{chipLabel}</span>
        </ToggleGroupItem>
      ))}
    </ToggleGroup>
  )
}
