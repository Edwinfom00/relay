const MAIL_ARRIVAL_MESSAGE = "mail-arrival"

const ANSWER_WAIT_MS = 800

const ICON = "/app-icons/icon-192.png"

const BADGE = "/app-icons/badge-96.png"

const HOME = "/inbox"

function listPages() {
  return self.clients.matchAll({ type: "window", includeUncontrolled: true })
}

function offerToPage(page, arrival) {
  return new Promise((resolve) => {
    const { port1, port2 } = new MessageChannel()
    const timer = setTimeout(() => resolve(false), ANSWER_WAIT_MS)
    port1.onmessage = () => {
      clearTimeout(timer)
      resolve(true)
    }
    page.postMessage({ kind: MAIL_ARRIVAL_MESSAGE, arrival }, [port2])
  })
}

async function announce({ arrival, isAlwaysShown }) {
  if (!isAlwaysShown) {
    const focused = (await listPages()).find((page) => page.focused)
    if (focused && (await offerToPage(focused, arrival))) return
  }

  await self.registration.showNotification(arrival.title, {
    body: [arrival.subject, arrival.snippet].filter(Boolean).join("\n"),
    icon: ICON,
    badge: BADGE,
    tag: arrival.id,
    data: { url: arrival.url },
  })
}

async function openMail(path) {
  const url = new URL(path, self.location.origin).href
  const pages = await listPages()
  const page =
    pages.find(({ visibilityState }) => visibilityState === "visible") ??
    pages[0]
  if (!page) return self.clients.openWindow(url)

  try {
    await page.focus()
    return await page.navigate(url)
  } catch {
    return self.clients.openWindow(url)
  }
}

self.addEventListener("install", () => self.skipWaiting())

self.addEventListener("activate", (event) => {
  event.waitUntil(self.clients.claim())
})

self.addEventListener("push", (event) => {
  if (event.data) event.waitUntil(announce(event.data.json()))
})

self.addEventListener("notificationclick", (event) => {
  event.notification.close()
  event.waitUntil(openMail(event.notification.data?.url ?? HOME))
})
