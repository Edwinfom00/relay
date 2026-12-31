import { getSidebarDefaultOpen } from "@/modules/shell/server/queries"
import { ShellSkeleton } from "@/modules/shell/ui/components/shell-skeleton"

export async function ShellSkeletonView() {
  return <ShellSkeleton isOpen={await getSidebarDefaultOpen()} />
}
