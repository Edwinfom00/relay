import type { Locale } from "@/lib/i18n/config"

export const EMOJI_GROUPS = [
  "smileys",
  "people",
  "nature",
  "food",
  "travel",
  "activities",
  "objects",
  "symbols",
] as const

export type EmojiGroup = (typeof EMOJI_GROUPS)[number]

export type Emoji = {
  character: string
  label: string
  searchText: string
}

export type EmojiLibrary = Record<EmojiGroup, Emoji[]>

const LOADERS: Record<
  Locale,
  () => Promise<{ default: Record<EmojiGroup, string[][]> }>
> = {
  en: () => import("./en.json"),
  fr: () => import("./fr.json"),
}

const DIACRITICS = /\p{M}/gu

const WORD_BREAKS = /[^\p{L}\p{N}]+/gu

function normalize(text: string) {
  return text
    .normalize("NFD")
    .replace(DIACRITICS, "")
    .replace(WORD_BREAKS, " ")
    .toLowerCase()
}

export async function loadEmojiLibrary(locale: Locale) {
  const { default: groups } = await LOADERS[locale]()
  return Object.fromEntries(
    EMOJI_GROUPS.map((group) => [
      group,
      groups[group].map(([character, label, keywords]) => ({
        character,
        label,
        searchText: normalize(` ${label} ${keywords}`),
      })),
    ])
  ) as EmojiLibrary
}

export function searchEmoji(library: EmojiLibrary, query: string) {
  const words = normalize(query).split(" ").filter(Boolean)
  const phrase = ` ${words.join(" ")}`
  const matches = EMOJI_GROUPS.flatMap((group) => library[group]).filter(
    ({ searchText }) => words.every((word) => searchText.includes(` ${word}`))
  )
  return [
    ...matches.filter(({ searchText }) => searchText.startsWith(phrase)),
    ...matches.filter(({ searchText }) => !searchText.startsWith(phrase)),
  ]
}
