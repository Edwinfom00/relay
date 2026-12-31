import "server-only"

const REQUEST_TIMEOUT_MS = 10_000

export function fetchProvider(
  url: string,
  init?: RequestInit,
  timeoutMs = REQUEST_TIMEOUT_MS
) {
  return fetch(url, {
    ...init,
    cache: "no-store",
    signal: AbortSignal.timeout(timeoutMs),
  })
}

export function postForm(url: string, values: Record<string, string>) {
  return fetchProvider(url, {
    method: "POST",
    body: new URLSearchParams(values),
  })
}

export function fetchWithToken(
  url: string,
  accessToken: string,
  timeoutMs?: number
) {
  return fetchProvider(
    url,
    { headers: { authorization: `Bearer ${accessToken}` } },
    timeoutMs
  )
}
