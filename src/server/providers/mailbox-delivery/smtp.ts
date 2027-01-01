import "server-only"
import { createTransport, type Transporter } from "nodemailer"
import { CodedError, errorCode } from "@/lib/error-code"
import { resolvePublicAddress } from "@/server/providers/imap/public-address"
import { toMessage } from "./message"
import {
  DeliveryRefusal,
  type DeliveryAccess,
  type MailboxDelivery,
} from "./types"

const IMPLICIT_TLS_PORT = 465

const SUBMISSION_PORTS = [IMPLICIT_TLS_PORT, 587]

const CONNECTION_TIMEOUT_MS = 10_000

const SOCKET_TIMEOUT_MS = 60_000

const REJECTED_LOGIN = "EAUTH"

function toSmtpHost(imapHost: string) {
  return imapHost.replace(/^imap\./, "smtp.")
}

async function openTransport(
  access: Extract<DeliveryAccess, { kind: "password" }>
): Promise<Transporter> {
  const servername = toSmtpHost(access.host)
  const host = await resolvePublicAddress(servername).catch(() => undefined)
  if (!host) throw new DeliveryRefusal("unavailable")

  for (const port of SUBMISSION_PORTS) {
    const transport = createTransport({
      host,
      port,
      secure: port === IMPLICIT_TLS_PORT,
      requireTLS: true,
      tls: { servername },
      auth: { user: access.username, pass: access.password },
      connectionTimeout: CONNECTION_TIMEOUT_MS,
      greetingTimeout: CONNECTION_TIMEOUT_MS,
      socketTimeout: SOCKET_TIMEOUT_MS,
    })
    try {
      await transport.verify()
      return transport
    } catch (error) {
      transport.close()
      const code = errorCode(error)
      if (code === REJECTED_LOGIN) throw new DeliveryRefusal("unauthorized")
      console.warn(`[smtp] Port ${port} could not be used`, code)
    }
  }
  throw new DeliveryRefusal("unavailable")
}

function isRefusedByServer(error: unknown) {
  return (
    error instanceof Error &&
    "responseCode" in error &&
    typeof error.responseCode === "number" &&
    error.responseCode >= 400
  )
}

export const deliverWithSmtp: MailboxDelivery = async (access, mail) => {
  if (access.kind !== "password") {
    throw new CodedError("mail_delivery_password_missing")
  }

  const transport = await openTransport(access)
  const receipt = await transport
    .sendMail(toMessage(mail))
    .catch((error: unknown) => {
      throw new DeliveryRefusal(
        isRefusedByServer(error) ? "rejected" : "uncertain"
      )
    })
    .finally(() => transport.close())
  if (receipt.rejected?.length) throw new DeliveryRefusal("uncertain")
}
