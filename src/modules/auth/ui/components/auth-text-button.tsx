import { cn } from "@/lib/utils"

export function AuthTextButton({
  className,
  ...props
}: React.ComponentProps<"button">) {
  return (
    <button
      type="button"
      className={cn(
        "w-fit rounded-sm text-sm font-medium text-foreground underline underline-offset-4 outline-none hover:text-secondary focus-visible:ring-3 focus-visible:ring-ring/50 disabled:text-muted-foreground disabled:no-underline",
        className
      )}
      {...props}
    />
  )
}
