import "server-only"
import { createCipheriv, createDecipheriv, randomBytes } from "node:crypto"
import { z } from "zod"
import { CodedError, errorCode } from "@/lib/error-code"

type EncryptionKey = {
  version: number
  key: Buffer
}

type SealedSecret = {
  sealedSecret: string
  keyVersion: number
}

const ALGORITHM = "aes-256-gcm"

const KEY_BYTES = 32

const IV_BYTES = 12

const TAG_BYTES = 16

const KEY_ENTRY = /^([1-9]\d*):([A-Za-z0-9+/]+={0,2})$/

const mailboxSecretSchema = z.discriminatedUnion("kind", [
  z.object({
    kind: z.literal("oauth"),
    accessToken: z.string(),
    refreshToken: z.string(),
    expiresAt: z.number(),
  }),
  z.object({
    kind: z.literal("password"),
    host: z.string(),
    port: z.number(),
    username: z.string(),
    password: z.string(),
  }),
])

export type MailboxSecret = z.infer<typeof mailboxSecretSchema>

function readKeys(): EncryptionKey[] {
  const entries = process.env.MAILBOX_ENCRYPTION_KEYS
  if (!entries) throw new CodedError("mailbox_encryption_keys_missing")

  return entries.split(",").map((entry) => {
    const [, version, encodedKey] = entry.trim().match(KEY_ENTRY) ?? []
    const key = Buffer.from(encodedKey ?? "", "base64")
    if (key.length !== KEY_BYTES) {
      throw new CodedError("mailbox_encryption_keys_invalid")
    }
    return { version: Number(version), key }
  })
}

export function canSealSecrets() {
  try {
    readKeys()
    return true
  } catch (error) {
    console.error("[accounts] Credentials cannot be sealed", errorCode(error))
    return false
  }
}

export function sealSecret(
  mailboxId: string,
  secret: MailboxSecret
): SealedSecret {
  const [{ version, key }] = readKeys()
  const iv = randomBytes(IV_BYTES)
  const cipher = createCipheriv(ALGORITHM, key, iv, {
    authTagLength: TAG_BYTES,
  })
  cipher.setAAD(Buffer.from(mailboxId))
  const content = Buffer.concat([
    cipher.update(JSON.stringify(secret), "utf8"),
    cipher.final(),
  ])
  return {
    sealedSecret: Buffer.concat([iv, cipher.getAuthTag(), content]).toString(
      "base64"
    ),
    keyVersion: version,
  }
}

export function openSecret(
  mailboxId: string,
  { sealedSecret, keyVersion }: SealedSecret
): MailboxSecret {
  const match = readKeys().find(({ version }) => version === keyVersion)
  if (!match) throw new CodedError("mailbox_encryption_key_retired")

  const sealed = Buffer.from(sealedSecret, "base64")
  const decipher = createDecipheriv(
    ALGORITHM,
    match.key,
    sealed.subarray(0, IV_BYTES),
    { authTagLength: TAG_BYTES }
  )
  decipher.setAAD(Buffer.from(mailboxId))
  decipher.setAuthTag(sealed.subarray(IV_BYTES, IV_BYTES + TAG_BYTES))
  const content = Buffer.concat([
    decipher.update(sealed.subarray(IV_BYTES + TAG_BYTES)),
    decipher.final(),
  ])
  return mailboxSecretSchema.parse(JSON.parse(content.toString("utf8")))
}
