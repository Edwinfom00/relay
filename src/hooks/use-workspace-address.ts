"use client"

import { useQuery } from "@tanstack/react-query"
import { useDebouncedValue } from "@/hooks/use-debounced-value"
import { isWorkspaceAddress } from "@/lib/workspace-address"

type AddressCheck = {
  isAvailable: boolean
  suggestion?: string
}

type UseWorkspaceAddressOptions = {
  address: string
  isActive: boolean
  scope: string
  check: (address: string) => Promise<AddressCheck>
}

const CHECK_DELAY_MS = 350

const RESULT_FRESH_MS = 15_000

export function useWorkspaceAddress({
  address,
  isActive,
  scope,
  check,
}: UseWorkspaceAddressOptions) {
  const settledAddress = useDebouncedValue(address, CHECK_DELAY_MS)
  const isCheckable = isActive && isWorkspaceAddress(address)
  const { data, isError } = useQuery({
    queryKey: ["workspace-address", scope, settledAddress],
    queryFn: () => check(settledAddress),
    enabled: isCheckable && isWorkspaceAddress(settledAddress),
    staleTime: RESULT_FRESH_MS,
    retry: false,
  })

  if (!isCheckable || isError) return { status: "idle" as const }
  if (address !== settledAddress || !data) {
    return { status: "checking" as const }
  }
  return data.isAvailable
    ? { status: "available" as const }
    : { status: "taken" as const, suggestion: data.suggestion }
}
