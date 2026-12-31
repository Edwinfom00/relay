"use client"

import { useCallback } from "react"
import type { FieldValues, Path, UseFormSetError } from "react-hook-form"

type FieldErrors = Record<string, string[] | undefined>

export function useApplyFieldErrors<TValues extends FieldValues>(
  setError: UseFormSetError<TValues>
) {
  return useCallback(
    (fieldErrors?: FieldErrors) => {
      const invalidFields = Object.entries(fieldErrors ?? {}).flatMap(
        ([name, messages]) =>
          messages?.[0] ? [{ name, message: messages[0] }] : []
      )

      invalidFields.forEach(({ name, message }, index) => {
        setError(
          name as Path<TValues>,
          { type: "server", message },
          { shouldFocus: index === 0 }
        )
      })
    },
    [setError]
  )
}
