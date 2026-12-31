import { Input } from "@/components/ui/input"
import { cn } from "@/lib/utils"

type ComposerInputProps = React.ComponentProps<typeof Input> & {
  isTitle?: boolean
}

export function ComposerInput({
  isTitle = false,
  className,
  ...props
}: ComposerInputProps) {
  return (
    <Input
      autoComplete="off"
      className={cn(
        "rounded-md border-none bg-transparent px-0 shadow-none focus-visible:ring-0 disabled:bg-transparent aria-invalid:ring-0 dark:bg-transparent dark:disabled:bg-transparent dark:aria-invalid:ring-0",
        isTitle
          ? "h-10 text-lg font-semibold tracking-tight md:text-lg"
          : "h-7 text-sm md:text-sm",
        className
      )}
      {...props}
    />
  )
}
