import "server-only"

const REQUEST_TIMEOUT_MS = 10_000

export function fetchProvider(url: string, init?: RequestInit) {
  return fetch(url, {
    ...init,
    cache: "no-store",
    signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
  })
}

export function postForm(url: string, values: Record<string, string>) {
  return fetchProvider(url, {
    method: "POST",
    body: new URLSearchParams(values),
  })
}

export function fetchWithToken(url: string, accessToken: string) {
  return fetchProvider(url, {
    headers: { authorization: `Bearer ${accessToken}` },
  })
}
