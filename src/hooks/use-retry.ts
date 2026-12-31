"use client"

import { useTransition } from "react"

export function useRetry(retry: () => void) {
  const [isPending, startTransition] = useTransition()

  return {
    isPending,
    onRetry: () => startTransition(() => retry()),
  }
}
