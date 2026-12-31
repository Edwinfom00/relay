import type { MailProvider } from "@/components/shared/mail-provider-icon"

type PostBox = {
  number: number
  provider?: MailProvider
  opensAfterSeconds?: number
}

export const POST_BOXES: PostBox[] = [
  { number: 1 },
  { number: 2, provider: "gmail", opensAfterSeconds: 0 },
  { number: 3 },
  { number: 4, provider: "outlook", opensAfterSeconds: 4 },
  { number: 5 },
  { number: 6 },
  { number: 7 },
  { number: 8, provider: "yahoo", opensAfterSeconds: 2 },
  { number: 9 },
  { number: 10, provider: "imap", opensAfterSeconds: 6 },
  { number: 11 },
]
