import type { MailCategory } from "@/lib/mail-categories"

export type SortedCategory = Exclude<MailCategory, "primary" | "important">

export const CATEGORY_FOLDERS: Record<SortedCategory, string[]> = {
  social: ["CATEGORY_SOCIAL", "CATEGORY_FORUMS"],
  updates: ["CATEGORY_UPDATES"],
  promotions: ["CATEGORY_PROMOTIONS"],
}

export const SORTED_CATEGORIES = Object.keys(
  CATEGORY_FOLDERS
) as SortedCategory[]
