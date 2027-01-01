"use client"

import { useSyncExternalStore } from "react"

type FolderSender = {
  name: string
  address: string
}

type FolderRequest =
  | { kind: "create"; sender?: FolderSender }
  | { kind: "edit"; folderId: string }
  | { kind: "delete"; folderId: string }

type FolderDialogState = {
  request: FolderRequest | null
  isOpen: boolean
  openings: number
}

const CLOSED: FolderDialogState = { request: null, isOpen: false, openings: 0 }

const listeners = new Set<() => void>()

let state = CLOSED

function change(next: FolderDialogState) {
  state = next
  listeners.forEach((notify) => notify())
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

export function openFolderDialog(request: FolderRequest) {
  change({ request, isOpen: true, openings: state.openings + 1 })
}

export function closeFolderDialog() {
  change({ ...state, isOpen: false })
}

export function useFolderDialog() {
  return useSyncExternalStore(
    subscribe,
    () => state,
    () => CLOSED
  )
}
