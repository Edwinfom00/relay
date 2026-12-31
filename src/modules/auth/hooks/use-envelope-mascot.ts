"use client"

import { useState } from "react"
import type { MascotMood } from "@/components/shared/envelope-mascot"
import {
  MASCOT_GAZE_FULL_LENGTH,
  MASCOT_GAZE_RANGE,
} from "@/modules/auth/constants/mascot"

type WatchedField = "text" | "password"

type MascotStatus = {
  isPending: boolean
  hasError: boolean
}

function gazeForLength(length: number) {
  const progress = Math.min(length / MASCOT_GAZE_FULL_LENGTH, 1)
  return (progress * 2 - 1) * MASCOT_GAZE_RANGE
}

export function useEnvelopeMascot({ isPending, hasError }: MascotStatus) {
  const [focusedField, setFocusedField] = useState<WatchedField | null>(null)
  const [textLength, setTextLength] = useState(0)
  const [isPasswordVisible, setIsPasswordVisible] = useState(false)

  function resolveMood(): MascotMood {
    if (isPending) return "sending"
    if (focusedField === "password") {
      return isPasswordVisible ? "peeking" : "hiding"
    }
    if (focusedField === "text") return "watching"
    return hasError ? "worried" : "idle"
  }

  function readText(event: React.SyntheticEvent<HTMLElement>) {
    if (event.target instanceof HTMLInputElement) {
      setTextLength(event.target.value.length)
    }
  }

  const textFieldProps = {
    onFocus: (event: React.FocusEvent<HTMLElement>) => {
      setFocusedField("text")
      readText(event)
    },
    onInput: readText,
    onBlur: () => setFocusedField(null),
  }

  const passwordFieldProps = {
    onFocus: () => setFocusedField("password"),
    onBlur: () => setFocusedField(null),
  }

  return {
    mood: resolveMood(),
    gaze: focusedField === "text" ? gazeForLength(textLength) : 0,
    isPasswordVisible,
    setIsPasswordVisible,
    textFieldProps,
    passwordFieldProps,
  }
}
