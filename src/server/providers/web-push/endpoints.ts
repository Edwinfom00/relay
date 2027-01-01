import "server-only"

const PUSH_HOSTS = [
  "fcm.googleapis.com",
  "jmt17.google.com",
  "push.services.mozilla.com",
  "notify.windows.com",
  "push.apple.com",
]

const APPLE_HOST = "push.apple.com"

function isWithin(hostname: string, host: string) {
  return hostname === host || hostname.endsWith(`.${host}`)
}

export function isPushEndpoint(endpoint: string) {
  if (!URL.canParse(endpoint)) return false
  const { protocol, hostname, port, username } = new URL(endpoint)
  return (
    protocol === "https:" &&
    !port &&
    !username &&
    PUSH_HOSTS.some((host) => isWithin(hostname, host))
  )
}

export function mustAlwaysShow(endpoint: string) {
  return isWithin(new URL(endpoint).hostname, APPLE_HOST)
}
