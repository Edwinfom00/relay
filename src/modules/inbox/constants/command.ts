import type { ThreadView } from "@/modules/inbox/validators/thread-view"

export const COMMAND_MENU_KEY = "k"

export const LIST_SEARCH_KEY = "/"

export const EVERYWHERE_VIEW: ThreadView = { kind: "everywhere", id: "all" }

export const RECEIVED_VIEW: ThreadView = { kind: "received", id: "all" }

export const PREVIEWED_THREADS_MAX = 3

export const FOUND_THREADS_MAX = 20

export const FOUND_PEOPLE_MAX = 3

export const THREAD_SEARCH_MIN_LENGTH = 2

export const RECENT_THREADS_MAX = 5
