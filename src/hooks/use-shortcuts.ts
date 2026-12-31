"use client"

import { useEffect, useEffectEvent } from "react"

type Shortcuts = Record<string, (() => void) | undefined>

const TYPING_TARGETS =
  "input:not([type=checkbox]), textarea, select, [contenteditable=true]"

const OPEN_LAYERS =
  "[role=dialog], [role=alertdialog], [role=menu], [role=listbox]"

export function useShortcuts(shortcuts: Shortcuts) {
  const runShortcut = useEffectEvent((event: KeyboardEvent) => {
    if (event.defaultPrevented || event.isComposing) return
    if (event.ctrlKey || event.metaKey || event.altKey) return
    const run = shortcuts[event.key.toLowerCase()]
    if (!run) return
    if (event.target instanceof Element && event.target.closest(TYPING_TARGETS))
      return
    if (document.querySelector(OPEN_LAYERS)) return
    event.preventDefault()
    run()
  })

  useEffect(() => {
    const listen = (event: KeyboardEvent) => runShortcut(event)
    window.addEventListener("keydown", listen)
    return () => window.removeEventListener("keydown", listen)
  }, [])
}
