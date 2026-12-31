import "server-only"
import type { MailProvider } from "@/components/shared/mail-provider-icon"
import { CodedError } from "@/lib/error-code"
import { gmail } from "./gmail"
import type { MailboxSource } from "./types"

export { SourceRefusal } from "./types"
export type {
  MailboxSource,
  SourceAttachment,
  SourceContent,
  SourceDetail,
  SourceFile,
  SourceFolder,
  SourceFolderKind,
  SourceMessage,
  SourcePart,
  SourceRange,
  SourceRecipients,
} from "./types"

const SOURCES: Partial<Record<MailProvider, MailboxSource>> = { gmail }

export const SYNCED_PROVIDERS = Object.keys(SOURCES) as MailProvider[]

export function isSyncedProvider(provider: MailProvider) {
  return provider in SOURCES
}

export function getMailboxSource(provider: MailProvider) {
  const source = SOURCES[provider]
  if (!source) throw new CodedError(`${provider}_sync_unsupported`)
  return source
}
