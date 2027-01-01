import { getTranslations } from "next-intl/server"
import type { InboxSearchParams } from "@/modules/inbox/@types"
import { getFolder } from "@/modules/inbox/server/queries"
import { ThreadPage } from "@/modules/inbox/ui/components/thread-page"

type FolderViewProps = {
  params: Promise<{ folderId: string }>
  searchParams: InboxSearchParams
}

export async function FolderView({ params, searchParams }: FolderViewProps) {
  const { folderId } = await params
  const [page, t] = await Promise.all([
    getFolder(folderId, searchParams),
    getTranslations("inbox.folder"),
  ])

  return (
    <ThreadPage
      page={page}
      title={page.name}
      emptyTitle={t("emptyTitle")}
      emptyDescription={
        page.isRelayFolder ? t("relayEmptyDescription") : t("emptyDescription")
      }
    />
  )
}
