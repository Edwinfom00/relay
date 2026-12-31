import { getTranslations } from "next-intl/server"
import { getFolder } from "@/modules/inbox/server/queries"
import { ThreadPage } from "@/modules/inbox/ui/components/thread-page"

type FolderViewProps = {
  params: Promise<{ folderId: string }>
}

export async function FolderView({ params }: FolderViewProps) {
  const { folderId } = await params
  const [page, t] = await Promise.all([
    getFolder(folderId),
    getTranslations("inbox.folder"),
  ])

  return (
    <ThreadPage
      page={page}
      title={page.name}
      emptyTitle={t("emptyTitle")}
      emptyDescription={t("emptyDescription")}
    />
  )
}
