import { z } from "zod"
import { MAIL_SECTIONS } from "@/lib/mail-sections"

const VIEW_ID_MAX_LENGTH = 128

const viewIdSchema = z.string().min(1).max(VIEW_ID_MAX_LENGTH)

export const threadViewSchema = z.discriminatedUnion("kind", [
  z.object({ kind: z.literal("section"), id: z.enum(MAIL_SECTIONS) }),
  z.object({ kind: z.literal("folder"), id: viewIdSchema }),
  z.object({ kind: z.literal("mailbox"), id: viewIdSchema }),
  z.object({ kind: z.literal("everywhere"), id: z.literal("all") }),
])

export type ThreadView = z.infer<typeof threadViewSchema>

export function isInboxView({ kind, id }: ThreadView) {
  return kind === "mailbox" || (kind === "section" && id === "inbox")
}

export function isOutgoingView({ kind, id }: ThreadView) {
  return kind === "section" && (id === "sent" || id === "drafts")
}
