import { z } from "zod"
import { MAIL_SECTIONS } from "@/lib/mail-sections"

const VIEW_ID_MAX_LENGTH = 128

export const viewIdSchema = z.string().min(1).max(VIEW_ID_MAX_LENGTH)

export const threadViewSchema = z.discriminatedUnion("kind", [
  z.object({ kind: z.literal("section"), id: z.enum(MAIL_SECTIONS) }),
  z.object({ kind: z.literal("folder"), id: viewIdSchema }),
  z.object({
    kind: z.literal("mailbox"),
    id: viewIdSchema,
    section: z.enum(MAIL_SECTIONS),
  }),
  z.object({ kind: z.literal("everywhere"), id: z.literal("all") }),
  z.object({ kind: z.literal("received"), id: z.literal("all") }),
])

export type ThreadView = z.infer<typeof threadViewSchema>

export function sectionOf(view: ThreadView) {
  if (view.kind === "section") return view.id
  return view.kind === "mailbox" ? view.section : undefined
}

export function isInboxView(view: ThreadView) {
  return sectionOf(view) === "inbox"
}

export function isOutgoingView(view: ThreadView) {
  const section = sectionOf(view)
  return section === "sent" || section === "drafts"
}
