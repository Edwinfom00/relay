import "server-only"
import { get } from "node:https"
import type { IncomingMessage } from "node:http"
import { CodedError } from "@/lib/error-code"
import { resolvePublicAddress } from "@/server/providers/imap/public-address"

type DownloadOptions = {
  maxBytes: number
  stopAt?: string
  signal: AbortSignal
}

const REDIRECTS_MAX = 4

const REQUEST_HEADERS = {
  "user-agent": "Mozilla/5.0 (compatible; LogoFetcher/1.0)",
  "accept-encoding": "identity",
  accept: "*/*",
}

async function openPublicUrl(url: URL, signal: AbortSignal) {
  if (url.protocol !== "https:" || url.port) {
    throw new CodedError("url_not_allowed")
  }
  const address = await resolvePublicAddress(url.hostname)
  if (!address) throw new CodedError("address_not_public")

  return new Promise<IncomingMessage>((resolve, reject) => {
    get(
      {
        host: address,
        servername: url.hostname,
        path: `${url.pathname}${url.search}`,
        headers: { ...REQUEST_HEADERS, host: url.hostname },
        agent: false,
        signal,
      },
      resolve
    ).on("error", reject)
  })
}

async function readBody(
  response: IncomingMessage,
  { maxBytes, stopAt }: DownloadOptions
) {
  const chunks: Buffer[] = []
  let size = 0
  for await (const chunk of response as AsyncIterable<Buffer>) {
    chunks.push(chunk)
    size += chunk.length
    if (stopAt && (size > maxBytes || chunk.includes(stopAt))) break
    if (size > maxBytes) throw new CodedError("body_too_large")
  }
  return Buffer.concat(chunks)
}

export async function download(address: string, options: DownloadOptions) {
  let url = new URL(address)

  for (let redirects = 0; redirects <= REDIRECTS_MAX; redirects += 1) {
    const response = await openPublicUrl(url, options.signal)
    const { statusCode = 0, headers } = response

    if (statusCode >= 300 && statusCode < 400 && headers.location) {
      response.destroy()
      url = new URL(headers.location, url)
      continue
    }
    const encoding = headers["content-encoding"] ?? "identity"
    if (statusCode !== 200 || encoding !== "identity") {
      response.destroy()
      throw new CodedError("download_refused")
    }
    return { url, body: await readBody(response, options) }
  }
  throw new CodedError("too_many_redirects")
}
