"use client"

import { useEffect } from "react"

export function useReloadRestoredPage() {
  useEffect(() => {
    function reloadRestoredPage(event: PageTransitionEvent) {
      if (event.persisted) window.location.reload()
    }
    window.addEventListener("pageshow", reloadRestoredPage)
    return () => window.removeEventListener("pageshow", reloadRestoredPage)
  }, [])
}
