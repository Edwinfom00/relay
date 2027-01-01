import { Suspense } from "react"
import { ErrorBoundary } from "@/components/shared/error-boundary"
import { CommandMenuView } from "@/modules/inbox/ui/views/command-menu-view"
import { FolderDialogsView } from "@/modules/inbox/ui/views/folder-dialogs-view"
import { MailComposerView } from "@/modules/inbox/ui/views/mail-composer-view"
import { ShellLayoutView } from "@/modules/shell/ui/views/shell-layout-view"
import { ShellSkeletonView } from "@/modules/shell/ui/views/shell-skeleton-view"

export default function WorkspaceLayout({ children }: LayoutProps<"/">) {
  return (
    <ErrorBoundary>
      <Suspense fallback={<ShellSkeletonView />}>
        <ShellLayoutView>
          {children}
          <ErrorBoundary fallback={<></>}>
            <Suspense fallback={null}>
              <MailComposerView />
            </Suspense>
          </ErrorBoundary>
          <ErrorBoundary fallback={<></>}>
            <Suspense fallback={null}>
              <CommandMenuView />
            </Suspense>
          </ErrorBoundary>
          <ErrorBoundary fallback={<></>}>
            <Suspense fallback={null}>
              <FolderDialogsView />
            </Suspense>
          </ErrorBoundary>
        </ShellLayoutView>
      </Suspense>
    </ErrorBoundary>
  )
}
