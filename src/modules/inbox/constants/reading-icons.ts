import {
  ForwardIcon,
  ReplyAllIcon,
  ReplyIcon,
  type LucideIcon,
} from "lucide-react"
import type { ReplyMode } from "@/modules/inbox/@types"

export const REPLY_ICONS: Record<ReplyMode, LucideIcon> = {
  reply: ReplyIcon,
  replyAll: ReplyAllIcon,
  forward: ForwardIcon,
}
