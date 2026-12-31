type ReplyContact = {
  name: string
  address: string
  isOwn: boolean
}

type AnsweredMail = {
  sender: ReplyContact
  to: ReplyContact[]
  cc: ReplyContact[]
}

type QuotedMail = {
  intro: string
  html: string | null
  text: string
}

const REPLY_PREFIX = /^\s*re\s*:/i

const FORWARD_PREFIX = /^\s*(?:fwd?|tr)\s*:/i

function addressesOf(contacts: ReplyContact[]) {
  return [
    ...new Set(
      contacts
        .filter(({ address, isOwn }) => address && !isOwn)
        .map(({ address }) => address)
    ),
  ]
}

export function replyRecipients(
  mode: "reply" | "replyAll" | "forward",
  { sender, to, cc }: AnsweredMail
) {
  if (mode === "forward") return { to: [], cc: [] }
  const authors = sender.isOwn ? to : [sender]
  if (mode === "reply") return { to: addressesOf(authors), cc: [] }

  const direct = addressesOf([...authors, ...to])
  return {
    to: direct,
    cc: addressesOf(cc).filter((address) => !direct.includes(address)),
  }
}

export function replySubject(
  mode: "reply" | "replyAll" | "forward",
  subject: string
) {
  const [pattern, prefix] =
    mode === "forward" ? [FORWARD_PREFIX, "Fwd: "] : [REPLY_PREFIX, "Re: "]
  return pattern.test(subject) ? subject : `${prefix}${subject}`
}

function escapeHtml(text: string) {
  return text
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
}

export function quoteMail({ intro, html, text }: QuotedMail) {
  const original =
    html ?? `<div style="white-space:pre-wrap">${escapeHtml(text)}</div>`
  return `<br><div class="gmail_quote"><div>${escapeHtml(intro)}</div><blockquote type="cite" style="margin:8px 0 0">${original}</blockquote></div>`
}
