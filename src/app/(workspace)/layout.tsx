import { Suspense } from "react"
import { ErrorBoundary } from "@/components/shared/error-boundary"
import { ShellLayoutView } from "@/modules/shell/ui/views/shell-layout-view"
import { ShellSkeletonView } from "@/modules/shell/ui/views/shell-skeleton-view"

export default function WorkspaceLayout({ children }: LayoutProps<"/">) {
  return (
    <ErrorBoundary>
      <Suspense fallback={<ShellSkeletonView />}>
        <ShellLayoutView>{children}</ShellLayoutView>
      </Suspense>
    </ErrorBoundary>
  )
}
