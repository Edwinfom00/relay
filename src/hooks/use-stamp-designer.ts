"use client"

import { useState } from "react"
import { resizeLogo } from "@/lib/resize-logo"
import {
  avatarLogo,
  DEFAULT_AVATAR_SEED,
  parseAvatarLogo,
} from "@/lib/workspace-logo"

type UseStampDesignerOptions = {
  nameSeed: string
  logo: string
  onSelect: (logo: string) => void
  onUnreadable: () => void
}

const SEED_LENGTH = 8

export function useStampDesigner({
  nameSeed,
  logo,
  onSelect,
  onUnreadable,
}: UseStampDesignerOptions) {
  const selected = parseAvatarLogo(logo)
  const [shuffledSeed, setShuffledSeed] = useState(
    selected && selected.style !== "initials" ? selected.seed : ""
  )
  const seed =
    shuffledSeed || nameSeed.replace(/-$/, "") || DEFAULT_AVATAR_SEED

  function shuffle() {
    const nextSeed = crypto.randomUUID().slice(0, SEED_LENGTH)
    setShuffledSeed(nextSeed)
    const style =
      selected && selected.style !== "initials" ? selected.style : "shapes"
    onSelect(avatarLogo(style, nextSeed))
  }

  async function applyFile(file?: File) {
    if (!file) return
    const image = await resizeLogo(file)
    if (image) onSelect(image)
    else onUnreadable()
  }

  return {
    selectedStyle: selected?.style,
    seed,
    shuffledSeed,
    shuffle,
    applyFile,
  }
}
