export const MAIL_CATEGORIES = [
  "primary",
  "important",
  "social",
  "updates",
  "promotions",
] as const

export type MailCategory = (typeof MAIL_CATEGORIES)[number]
