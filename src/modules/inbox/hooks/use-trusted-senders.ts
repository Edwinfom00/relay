"use client"

import { useSyncExternalStore } from "react"
import { z } from "zod"
import { TRUSTED_SENDERS_KEY } from "@/modules/inbox/constants/reading"

const sendersSchema = z.array(z.string())

const listeners = new Set<() => void>()

let sessionValue = "[]"

function readValue() {
  try {
    return localStorage.getItem(TRUSTED_SENDERS_KEY) ?? sessionValue
  } catch {
    return sessionValue
  }
}

function readSenders(value: string) {
  try {
    return sendersSchema.safeParse(JSON.parse(value)).data ?? []
  } catch {
    return []
  }
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  window.addEventListener("storage", listener)
  return () => {
    listeners.delete(listener)
    window.removeEventListener("storage", listener)
  }
}

export function useTrustedSender(address: string) {
  const senders = readSenders(
    useSyncExternalStore(subscribe, readValue, () => "[]")
  )
  const isTrusted = address !== "" && senders.includes(address)

  function trust() {
    sessionValue = JSON.stringify([
      ...new Set([...readSenders(readValue()), address]),
    ])
    try {
      localStorage.setItem(TRUSTED_SENDERS_KEY, sessionValue)
    } catch {}
    listeners.forEach((listener) => listener())
  }

  return { isTrusted, trust }
}
