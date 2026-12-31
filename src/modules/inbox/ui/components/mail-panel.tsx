import { cn } from "@/lib/utils"

export function MailPanel({
  className,
  ...props
}: React.ComponentProps<"section">) {
  return (
    <section
      className={cn(
        "flex min-w-0 flex-col overflow-hidden bg-background md:rounded-md md:border dark:md:bg-card",
        className
      )}
      {...props}
    />
  )
}

export const LIST_PANEL_CLASS_NAME = "flex-1 lg:w-88 lg:flex-none xl:w-104"

export const READING_PANEL_CLASS_NAME = "flex-1"
