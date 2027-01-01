import { getCommandMenu } from "@/modules/inbox/server/queries"
import { CommandMenu } from "@/modules/inbox/ui/components/command-menu"

export async function CommandMenuView() {
  const menu = await getCommandMenu()
  if (!menu) return null
  return <CommandMenu key={menu.workspace.id} {...menu} />
}
