"use client"

import { flushSync } from "react-dom"
import { useTheme } from "next-themes"

const REVEAL_DURATION_MS = 550

const REVEAL_ATTRIBUTE = "data-theme-reveal"

function prefersReducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches
}

function revealFrom(origin: Element) {
  const { left, top, width, height } = origin.getBoundingClientRect()
  const x = left + width / 2
  const y = top + height / 2
  const radius = Math.hypot(
    Math.max(x, window.innerWidth - x),
    Math.max(y, window.innerHeight - y)
  )

  document.documentElement.animate(
    {
      clipPath: [
        `circle(0px at ${x}px ${y}px)`,
        `circle(${radius}px at ${x}px ${y}px)`,
      ],
    },
    {
      duration: REVEAL_DURATION_MS,
      easing: "cubic-bezier(0.65, 0, 0.35, 1)",
      pseudoElement: "::view-transition-new(root)",
    }
  )
}

export function useThemeReveal() {
  const { resolvedTheme, setTheme } = useTheme()

  async function toggleTheme(origin: Element) {
    const nextTheme = resolvedTheme === "dark" ? "light" : "dark"

    if (!document.startViewTransition || prefersReducedMotion()) {
      setTheme(nextTheme)
      return
    }

    const root = document.documentElement
    root.setAttribute(REVEAL_ATTRIBUTE, "")
    const transition = document.startViewTransition(() => {
      flushSync(() => setTheme(nextTheme))
    })

    try {
      await transition.ready
      revealFrom(origin)
      await transition.finished
    } catch {
      setTheme(nextTheme)
    } finally {
      root.removeAttribute(REVEAL_ATTRIBUTE)
    }
  }

  return { toggleTheme }
}
