"use client"

import { useState } from "react"
import { useQuery } from "@tanstack/react-query"
import { useLocale } from "next-intl"
import { z } from "zod"
import {
  EMOJI_GROUPS,
  loadEmojiLibrary,
  searchEmoji,
  type EmojiGroup,
} from "@/lib/emoji"

const RECENT_KEY = "relay:recent-emoji"

const RECENT_MAX = 24

const recentSchema = z.array(z.string()).max(RECENT_MAX)

type EmojiSection = "recent" | EmojiGroup

function readRecent() {
  try {
    const saved = JSON.parse(localStorage.getItem(RECENT_KEY) ?? "[]")
    return recentSchema.safeParse(saved).data ?? []
  } catch {
    return []
  }
}

export function rememberEmoji(character: string) {
  const kept = readRecent().filter((recent) => recent !== character)
  try {
    localStorage.setItem(
      RECENT_KEY,
      JSON.stringify([character, ...kept].slice(0, RECENT_MAX))
    )
  } catch {}
}

export function useEmojiPicker() {
  const locale = useLocale()
  const [recent] = useState(readRecent)
  const [query, setQuery] = useState("")
  const [section, setSection] = useState<EmojiSection>(
    recent.length > 0 ? "recent" : "smileys"
  )
  const {
    data: library,
    isError,
    refetch,
  } = useQuery({
    queryKey: ["emoji", locale],
    queryFn: () => loadEmojiLibrary(locale),
    staleTime: Infinity,
  })

  const isSearching = query.trim() !== ""

  function listEmoji() {
    if (!library) return []
    if (isSearching) return searchEmoji(library, query)
    if (section !== "recent") return library[section]
    const every = EMOJI_GROUPS.flatMap((group) => library[group])
    return recent.flatMap(
      (character) => every.find((emoji) => emoji.character === character) ?? []
    )
  }

  const sections: EmojiSection[] =
    recent.length > 0 ? ["recent", ...EMOJI_GROUPS] : [...EMOJI_GROUPS]

  return {
    emoji: listEmoji(),
    sections,
    section,
    query,
    isSearching,
    isLoading: !library && !isError,
    hasFailed: isError && !library,
    retry: () => void refetch(),
    changeQuery: setQuery,
    changeSection: (next: EmojiSection) => {
      setSection(next)
      setQuery("")
    },
  }
}
