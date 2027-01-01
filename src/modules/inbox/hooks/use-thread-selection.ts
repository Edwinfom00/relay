"use client"

import { useState } from "react"
import type { ThreadItem } from "@/modules/inbox/@types"

export function useThreadSelection(threads: ThreadItem[]) {
  const [isSelecting, setIsSelecting] = useState(false)
  const [chosenIds, setChosenIds] = useState<string[]>([])
  const selectedThreads = threads.filter(({ id }) => chosenIds.includes(id))
  const selectedIds = selectedThreads.map(({ id }) => id)
  const hasAll = threads.length > 0 && selectedIds.length === threads.length

  return {
    isSelecting,
    selectedIds,
    selectedThreads,
    hasAll,
    startSelecting: () => setIsSelecting(true),
    stopSelecting: () => {
      setIsSelecting(false)
      setChosenIds([])
    },
    toggleThread: (id: string) =>
      setChosenIds(
        selectedIds.includes(id)
          ? selectedIds.filter((selectedId) => selectedId !== id)
          : [...selectedIds, id]
      ),
    toggleAll: () => setChosenIds(hasAll ? [] : threads.map(({ id }) => id)),
  }
}

export type ThreadSelection = ReturnType<typeof useThreadSelection>
