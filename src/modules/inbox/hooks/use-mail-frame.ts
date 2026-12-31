"use client"

import { useCallback, useEffect, useRef } from "react"

const SCALE_MIN = 0.4

function watchFrame(frame: HTMLIFrameElement) {
  const page = frame.contentDocument
  const root = page?.documentElement
  const body = page?.querySelector("body")
  if (!page || !root || !body) return undefined

  let fittedWidth = 0

  function resize() {
    frame.style.height = `${root?.offsetHeight ?? 0}px`
  }

  function fit() {
    if (!root || !body) return
    fittedWidth = frame.clientWidth
    body.style.zoom = "1"
    const scale = root.clientWidth / root.scrollWidth
    if (scale > 0 && scale < 1) {
      body.style.zoom = String(Math.max(scale, SCALE_MIN))
    }
    resize()
  }

  const observer = new ResizeObserver(() => {
    if (frame.clientWidth === fittedWidth) resize()
    else fit()
  })
  observer.observe(frame)
  observer.observe(root)
  function passKey(event: KeyboardEvent) {
    const { key, code, ctrlKey, metaKey, altKey, shiftKey } = event
    const copy = new KeyboardEvent("keydown", {
      key,
      code,
      ctrlKey,
      metaKey,
      altKey,
      shiftKey,
      bubbles: true,
      cancelable: true,
    })
    if (!frame.dispatchEvent(copy)) event.preventDefault()
  }

  page.addEventListener("load", fit, true)
  page.addEventListener("keydown", passKey)
  fit()

  return () => {
    observer.disconnect()
    page.removeEventListener("load", fit, true)
    page.removeEventListener("keydown", passKey)
  }
}

export function useMailFrame() {
  const frameRef = useRef<HTMLIFrameElement>(null)
  const stopRef = useRef<() => void>(undefined)

  const watch = useCallback(() => {
    stopRef.current?.()
    stopRef.current = frameRef.current
      ? watchFrame(frameRef.current)
      : undefined
  }, [])

  useEffect(() => () => stopRef.current?.(), [])

  return { frameRef, watch }
}
