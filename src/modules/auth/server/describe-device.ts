import "server-only"

const BROWSERS = [
  { name: "Edge", pattern: /Edg(e|A|iOS)?\// },
  { name: "Opera", pattern: /OPR\// },
  { name: "Samsung Internet", pattern: /SamsungBrowser\// },
  { name: "Firefox", pattern: /(Firefox|FxiOS)\// },
  { name: "Chrome", pattern: /(Chrome|CriOS)\// },
  { name: "Safari", pattern: /Safari\// },
]

const SYSTEMS = [
  { name: "iPhone", pattern: /iPhone/ },
  { name: "iPad", pattern: /iPad/ },
  { name: "Android", pattern: /Android/ },
  { name: "Windows", pattern: /Windows/ },
  { name: "macOS", pattern: /Macintosh/ },
  { name: "ChromeOS", pattern: /CrOS/ },
  { name: "Linux", pattern: /Linux/ },
]

export function describeDevice(userAgent: string | null | undefined) {
  if (!userAgent) return undefined
  const browser = BROWSERS.find(({ pattern }) => pattern.test(userAgent))?.name
  const system = SYSTEMS.find(({ pattern }) => pattern.test(userAgent))?.name
  return browser && system ? { browser, system } : undefined
}
