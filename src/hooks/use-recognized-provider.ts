"use client"

import { useQuery } from "@tanstack/react-query"
import { z } from "zod"
import { useDebouncedValue } from "@/hooks/use-debounced-value"
import { mailDomain } from "@/lib/mail-domain"
import type { ProviderRecognition } from "@/lib/mail-recognition"

type RecognitionState =
  | ProviderRecognition
  | { status: "idle" }
  | { status: "checking" }

const LOOKUP_DELAY_MS = 450

const RESULT_FRESH_MS = 5 * 60_000

const addressSchema = z.string().trim().toLowerCase().pipe(z.email())

export function useRecognizedProvider(
  address: string,
  recognize: (address: string) => Promise<ProviderRecognition>
): RecognitionState {
  const settledAddress = useDebouncedValue(address, LOOKUP_DELAY_MS)
  const isValid = addressSchema.safeParse(address).success
  const isSettled = mailDomain(address) === mailDomain(settledAddress)
  const domain = mailDomain(address)
  const { data, isError } = useQuery({
    queryKey: ["mail-provider", domain],
    queryFn: () => recognize(address),
    enabled: isValid && isSettled,
    staleTime: RESULT_FRESH_MS,
    retry: false,
  })

  if (!isValid) return { status: "idle" }
  if (isError) return { status: "unknown" }
  return data ?? { status: "checking" }
}
