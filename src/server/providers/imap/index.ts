import "server-only"
import { ImapFlow } from "imapflow"
import { errorCode } from "@/lib/error-code"
import { resolvePublicAddress } from "./public-address"

type ImapLogin = {
  host: string
  port: number
  username: string
  password: string
}

type ImapLoginResult =
  | { status: "accepted" }
  | { status: "rejected" }
  | { status: "unreachable" }
  | { status: "insecure" }

const IMPLICIT_TLS_PORT = 993

const CONNECTION_TIMEOUT_MS = 10_000

const SOCKET_TIMEOUT_MS = 15_000

const CERTIFICATE_ERROR =
  /^(?:ERR_TLS|ERR_SSL|CERT_|DEPTH_ZERO|SELF_SIGNED|UNABLE_TO)/

function isRejectedLogin(error: unknown) {
  return (
    error instanceof Error &&
    "authenticationFailed" in error &&
    error.authenticationFailed === true
  )
}

export async function verifyImapLogin({
  host,
  port,
  username,
  password,
}: ImapLogin): Promise<ImapLoginResult> {
  const address = await resolvePublicAddress(host).catch(() => undefined)
  if (!address) return { status: "unreachable" }

  const isImplicitTls = port === IMPLICIT_TLS_PORT
  const client = new ImapFlow({
    host: address,
    servername: host,
    port,
    secure: isImplicitTls,
    doSTARTTLS: isImplicitTls ? undefined : true,
    auth: { user: username, pass: password },
    verifyOnly: true,
    logger: false,
    connectionTimeout: CONNECTION_TIMEOUT_MS,
    greetingTimeout: CONNECTION_TIMEOUT_MS,
    socketTimeout: SOCKET_TIMEOUT_MS,
  })
  client.on("error", (error: unknown) => {
    console.warn("[imap] Connection failed", errorCode(error))
  })

  try {
    await client.connect()
    return { status: "accepted" }
  } catch (error) {
    if (isRejectedLogin(error)) return { status: "rejected" }
    const code = errorCode(error)
    console.warn("[imap] Login could not be checked", code)
    return { status: CERTIFICATE_ERROR.test(code) ? "insecure" : "unreachable" }
  } finally {
    client.close()
  }
}
