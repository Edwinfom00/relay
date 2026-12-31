import "server-only"
import { errorCode } from "@/lib/error-code"
import { getSession } from "@/lib/session"
import { getCompanyLogo } from "./sender-logos"

const DAY_SECONDS = 24 * 60 * 60

const LOGO_HEADERS = {
  "Content-Type": "image/webp",
  "Cache-Control": `private, max-age=${7 * DAY_SECONDS}`,
}

const NO_LOGO_HEADERS = {
  "Cache-Control": `private, max-age=${DAY_SECONDS}`,
}

const UNFINISHED_HEADERS = {
  "Cache-Control": `private, max-age=${5 * 60}`,
}

const REFUSED_HEADERS = { "Cache-Control": "private, no-store" }

type SenderLogoContext = {
  params: Promise<{ domain: string }>
}

export async function handleSenderLogoRequest(
  _request: Request,
  { params }: SenderLogoContext
) {
  try {
    const [{ domain }, session] = await Promise.all([params, getSession()])
    if (!session?.user.emailVerified) {
      return new Response(null, { status: 401, headers: REFUSED_HEADERS })
    }

    const logo = await getCompanyLogo(domain)
    if (logo?.image) return new Response(logo.image, { headers: LOGO_HEADERS })
    return new Response(null, {
      status: 204,
      headers:
        logo?.isComplete === false ? UNFINISHED_HEADERS : NO_LOGO_HEADERS,
    })
  } catch (error) {
    console.error("[inbox] Sender logo was not read", errorCode(error))
    return new Response(null, { status: 500, headers: REFUSED_HEADERS })
  }
}
