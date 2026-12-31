import { Button } from "@/components/ui/button"
import { Spinner } from "@/components/ui/spinner"

type RetryButtonProps = {
  isPending: boolean
  label: string
  onRetry: () => void
}

export function RetryButton({ isPending, label, onRetry }: RetryButtonProps) {
  return (
    <Button
      variant="secondary"
      className="h-10 rounded-md px-5"
      disabled={isPending}
      onClick={onRetry}
    >
      {isPending && <Spinner data-icon="inline-start" />}
      {label}
    </Button>
  )
}
