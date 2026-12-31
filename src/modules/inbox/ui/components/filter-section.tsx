import { FieldLegend, FieldSet } from "@/components/ui/field"

type FilterSectionProps = {
  title: string
  hint?: string
  children: React.ReactNode
}

export function FilterSection({ title, hint, children }: FilterSectionProps) {
  return (
    <div className="p-6">
      <FieldSet className="min-w-0 gap-3">
        <FieldLegend className="app-heading mb-3 flex w-full items-baseline gap-2 data-[variant=legend]:text-sm">
          {title}
          {hint && (
            <span className="app-meta text-muted-foreground">{hint}</span>
          )}
        </FieldLegend>
        {children}
      </FieldSet>
    </div>
  )
}
