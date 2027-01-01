"use client"

import { useSyncExternalStore } from "react"

export type OpenedDraft = {
  mailboxId: string
  to: string[]
  cc: string[]
  bcc: string[]
  subject: string
  html: string
}

export type OpenedMail = {
  id: string
  to?: string[]
  draft?: OpenedDraft
}

type MailComposer = {
  mails: OpenedMail[]
  activeId: string | null
}

const CLOSED_COMPOSER: MailComposer = { mails: [], activeId: null }

const listeners = new Set<() => void>()

let composer = CLOSED_COMPOSER

function change(next: MailComposer) {
  composer = next
  listeners.forEach((notify) => notify())
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

export function writeMail(to?: string[]) {
  const id = crypto.randomUUID()
  change({ mails: [...composer.mails, { id, to }], activeId: id })
}

export function resumeMail(id: string) {
  change({ ...composer, activeId: id })
}

export function isMailOpened(id: string) {
  return composer.mails.some((mail) => mail.id === id)
}

export function isMailActive(id: string) {
  return composer.activeId === id
}

export function openMailDraft(id: string, draft: OpenedDraft) {
  change({
    mails: isMailOpened(id)
      ? composer.mails
      : [...composer.mails, { id, draft }],
    activeId: id,
  })
}

export function foldMail() {
  change({ ...composer, activeId: null })
}

export function closeMail(id: string) {
  change({
    mails: composer.mails.filter((mail) => mail.id !== id),
    activeId: composer.activeId === id ? null : composer.activeId,
  })
}

export function closeEveryMail() {
  change(CLOSED_COMPOSER)
}

export function useMailComposer() {
  return useSyncExternalStore(
    subscribe,
    () => composer,
    () => CLOSED_COMPOSER
  )
}
