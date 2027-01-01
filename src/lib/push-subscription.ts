const WORKER_URL = "/notifications-worker.js"

export function isPushSupported() {
  return (
    "serviceWorker" in navigator &&
    "PushManager" in window &&
    "Notification" in window
  )
}

function toBytes(base64Url: string) {
  const text = atob(base64Url.replaceAll("-", "+").replaceAll("_", "/"))
  return Uint8Array.from(text, (letter) => letter.charCodeAt(0))
}

function usesKey({ options }: PushSubscription, key: Uint8Array) {
  if (!options.applicationServerKey) return false
  const current = new Uint8Array(options.applicationServerKey)
  return (
    current.length === key.length &&
    current.every((byte, position) => byte === key[position])
  )
}

export async function subscribeToPush(publicKey: string) {
  await navigator.serviceWorker.register(WORKER_URL, {
    scope: "/",
    updateViaCache: "none",
  })
  const { pushManager } = await navigator.serviceWorker.ready
  const applicationServerKey = toBytes(publicKey)
  const existing = await pushManager.getSubscription()
  if (existing && !usesKey(existing, applicationServerKey)) {
    await existing.unsubscribe()
  }

  const subscription = await pushManager.subscribe({
    userVisibleOnly: true,
    applicationServerKey,
  })
  const { endpoint, keys } = subscription.toJSON()
  return { endpoint, p256dh: keys?.p256dh, auth: keys?.auth }
}

export async function unsubscribeFromPush() {
  const registration = await navigator.serviceWorker.getRegistration("/")
  const subscription = await registration?.pushManager.getSubscription()
  await subscription?.unsubscribe()
}
