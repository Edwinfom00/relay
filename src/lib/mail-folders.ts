export const FOLDER_ICONS = [
  "folder",
  "briefcase",
  "receipt",
  "users",
  "cart",
  "plane",
  "graduation",
  "code",
  "heart",
  "home",
] as const

export type FolderIcon = (typeof FOLDER_ICONS)[number]

export const DEFAULT_FOLDER_ICON: FolderIcon = "folder"

export const NEW_FOLDER_KEY = "n"

export const FOLDER_NAME_MAX_LENGTH = 40
