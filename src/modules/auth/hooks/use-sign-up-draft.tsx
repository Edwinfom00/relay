"use client"

import { createContext, useContext, useState } from "react"
import {
  emailField,
  nameField,
  newPasswordField,
} from "@/modules/auth/validators/fields"

type SignUpDraft = {
  name: string
  email: string
  hasValidPassword: boolean
}

type SignUpDraftContextValue = {
  draft: SignUpDraft
  isComplete: boolean
  readDraftInput: (event: React.FormEvent<HTMLElement>) => void
}

const EMPTY_DRAFT: SignUpDraft = { name: "", email: "", hasValidPassword: false }

const SignUpDraftContext = createContext<SignUpDraftContextValue | null>(null)

function applyInput(draft: SignUpDraft, field: string, value: string) {
  if (field === "name") return { ...draft, name: value }
  if (field === "email") return { ...draft, email: value }
  if (field === "password") {
    return {
      ...draft,
      hasValidPassword: newPasswordField.safeParse(value).success,
    }
  }
  return draft
}

export function SignUpDraftProvider({
  children,
}: {
  children: React.ReactNode
}) {
  const [draft, setDraft] = useState(EMPTY_DRAFT)
  const isComplete =
    draft.hasValidPassword &&
    nameField.safeParse(draft.name).success &&
    emailField.safeParse(draft.email).success

  function readDraftInput(event: React.FormEvent<HTMLElement>) {
    if (!(event.target instanceof HTMLInputElement)) return
    const { name, value } = event.target
    setDraft((current) => applyInput(current, name, value))
  }

  return (
    <SignUpDraftContext value={{ draft, isComplete, readDraftInput }}>
      {children}
    </SignUpDraftContext>
  )
}

export function useSignUpDraft() {
  const context = useContext(SignUpDraftContext)
  if (!context) {
    throw new Error("useSignUpDraft must be used within SignUpDraftProvider")
  }
  return context
}
