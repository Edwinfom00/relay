import { Building2Icon, MailPlusIcon, TicketIcon } from "lucide-react"
import type { WorkspaceSetup } from "@/lib/workspace-setup"

export const SETUP_ICONS: Record<WorkspaceSetup, React.ComponentType> = {
  create: Building2Icon,
  join: TicketIcon,
  connect: MailPlusIcon,
}
