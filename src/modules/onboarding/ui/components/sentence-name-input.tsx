import { cn } from "@/lib/utils"

type SentenceNameInputProps = React.ComponentProps<"input"> & {
  currentValue: string
}

export function SentenceNameInput({
  currentValue,
  placeholder,
  className,
  ...props
}: SentenceNameInputProps) {
  return (
    <span className="group/blank relative inline-grid max-w-full min-w-0 items-baseline">
      <span
        aria-hidden="true"
        className="invisible col-start-1 row-start-1 overflow-hidden pr-1 whitespace-pre"
      >
        {currentValue || placeholder}
      </span>
      <input
        type="text"
        size={1}
        placeholder={placeholder}
        className={cn(
          "col-start-1 row-start-1 w-full min-w-0 bg-transparent p-0 text-secondary caret-secondary outline-none placeholder:text-muted-foreground/60 read-only:opacity-60 dark:text-foreground",
          className
        )}
        {...props}
      />
      <span className="absolute inset-x-0 -bottom-0.5 h-0.5 rounded-full bg-foreground/20" />
      <span className="absolute inset-x-0 -bottom-0.5 h-0.5 origin-left scale-x-0 rounded-full group-has-aria-invalid/blank:scale-x-100 bg-secondary transition-transform duration-500 ease-out group-focus-within/blank:scale-x-100 group-has-aria-invalid/blank:bg-destructive motion-reduce:transition-none" />
    </span>
  )
}
