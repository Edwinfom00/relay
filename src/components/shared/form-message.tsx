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
    <Alert className={cn("rounded-md border-foreground", className)}>
      <CircleAlertIcon />
      <AlertDescription className="text-foreground">{message}</AlertDescription>
    </Alert>
  )
}
