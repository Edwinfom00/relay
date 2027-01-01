import { ACCESS_ISSUE_PARAM } from "@/lib/mail-access"

export const WORKSPACE_SETUPS = ["create", "join", "connect"] as const

export type WorkspaceSetup = (typeof WORKSPACE_SETUPS)[number]

export const SETUP_NOTICES = ["created", "joined", "copying", "saved"] as const

export type SetupNotice = (typeof SETUP_NOTICES)[number]

export const SETUP_PARAMS = {
  setup: "setup",
  notice: "notice",
  issue: ACCESS_ISSUE_PARAM,
  provider: "provider",
} as const

export function showSetup(setup?: WorkspaceSetup) {
  const url = new URL(window.location.href)
  Object.values(SETUP_PARAMS).forEach((name) => url.searchParams.delete(name))
  if (setup) url.searchParams.set(SETUP_PARAMS.setup, setup)
  window.history.replaceState(null, "", url)
}

type SetupState = {
  setup?: WorkspaceSetup
  notice?: SetupNotice
  issue?: string
  provider?: string
}

export function setupUrl(path: string, state: SetupState) {
  const params = new URLSearchParams()
  for (const [key, name] of Object.entries(SETUP_PARAMS)) {
    const value = state[key as keyof SetupState]
    if (value) params.set(name, value)
  }
  return `${path}?${params}`
}
