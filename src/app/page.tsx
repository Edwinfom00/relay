import { Suspense } from "react"
import { ErrorBoundary } from "@/components/shared/error-boundary"
import { HomeView } from "@/modules/site/ui/views/home-view"

export default function Page() {
  return (
    <ErrorBoundary>
      <Suspense>
        <HomeView />
      </Suspense>
    </ErrorBoundary>
  )
}
