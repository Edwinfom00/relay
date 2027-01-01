import { getComposer } from "@/modules/inbox/server/queries"
import { MailTray } from "@/modules/inbox/ui/components/mail-tray"

export async function MailComposerView() {
  const composer = await getComposer()
  if (!composer) return null
  return <MailTray key={composer.workspace.id} {...composer} />
}
