import { CircleAlertIcon } from "lucide-react"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { cn } from "@/lib/utils"

type FormMessageProps = {
  message?: string | null
  className?: string
}

export function FormMessage({ message, className }: FormMessageProps) {
  if (!message) return null

  return (
    <Alert
      variant="destructive"
      className={cn("rounded-md border-destructive", className)}
    >
      <CircleAlertIcon />
      <AlertDescription>{message}</AlertDescription>
    </Alert>
  )
}
