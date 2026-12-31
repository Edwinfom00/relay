"use client"

import { ServerErrorView } from "@/modules/site/ui/views/server-error-view"

type RootErrorProps = {
  error: unknown
  retry: () => void
}

export default function RootError({ error, retry }: RootErrorProps) {
  return <ServerErrorView error={error} retry={retry} />
}
