"use client"

import { GlobalErrorView } from "@/modules/site/ui/views/global-error-view"
import "./globals.css"

type GlobalErrorProps = {
  error: unknown
  retry: () => void
}

export default function GlobalError({ error, retry }: GlobalErrorProps) {
  return <GlobalErrorView error={error} retry={retry} />
}
