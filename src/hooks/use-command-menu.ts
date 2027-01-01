"use client"

import { useSyncExternalStore } from "react"

const listeners = new Set<() => void>()

let isMenuOpen = false

function change(isOpen: boolean) {
  isMenuOpen = isOpen
  listeners.forEach((notify) => notify())
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

export function openCommandMenu() {
  change(true)
}

export function closeCommandMenu() {
  change(false)
}

export function useCommandMenu() {
  return useSyncExternalStore(
    subscribe,
    () => isMenuOpen,
    () => false
  )
}
