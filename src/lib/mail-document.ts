type MailDocumentOptions = {
  html: string
  isDark: boolean
  isDesigned: boolean
  showsRemoteImages: boolean
  showsHistory: boolean
  remoteImageAttribute: string
}

const PALETTES = {
  light: {
    text: "#000000",
    muted: "#555555",
    link: "#155dfc",
    border: "#dedede",
    surface: "#f4f4f4",
  },
  dark: {
    text: "#ffffff",
    muted: "#aeaeae",
    link: "#ffffff",
    border: "#4a4a4a",
    surface: "#343434",
  },
}

const HISTORY_SELECTORS = [
  ".gmail_quote",
  ".yahoo_quoted",
  ".protonmail_quote",
  ".moz-cite-prefix",
  'blockquote[type="cite"]',
  "#divRplyFwdMsg",
  "#divRplyFwdMsg ~ *",
  "#appendonsend ~ *",
].join(",")

function readFontFaces() {
  const root = getComputedStyle(document.documentElement)
  const families = ["--font-inter", "--font-geist-mono"].map((name) =>
    root.getPropertyValue(name).split(",")[0].replace(/["']/g, "").trim()
  )
  const faces = Array.from(document.styleSheets).flatMap((sheet) => {
    try {
      return Array.from(sheet.cssRules)
        .filter((rule) => rule instanceof CSSFontFaceRule)
        .filter((rule) =>
          families.includes(
            rule.style.getPropertyValue("font-family").replace(/["']/g, "")
          )
        )
        .map((rule) =>
          rule.cssText.replace(
            /url\("([^"]+)"\)/g,
            (_, path: string) =>
              `url("${new URL(path, sheet.href ?? document.baseURI)}")`
          )
        )
    } catch {
      return []
    }
  })
  return { faces: faces.join("\n"), sans: families[0], mono: families[1] }
}

function toPolicy(showsRemoteImages: boolean) {
  const { origin } = window.location
  const images = showsRemoteImages ? `${origin} data: https: http:` : `${origin} data:`
  return [
    "default-src 'none'",
    `img-src ${images}`,
    `font-src ${origin}`,
    "style-src 'unsafe-inline'",
    "form-action 'none'",
  ].join("; ")
}

function toStyles(
  isDark: boolean,
  isDesigned: boolean,
  showsHistory: boolean
) {
  const isThemed = isDark && !isDesigned
  const palette = isThemed ? PALETTES.dark : PALETTES.light
  const { faces, sans, mono } = readFontFaces()

  return `${faces}
html { height: auto !important; overflow-x: auto; overflow-y: hidden; color-scheme: ${isThemed ? "dark" : "light"}; scrollbar-width: none; }
body { display: flow-root; height: auto !important; min-height: 0 !important; margin: 0; padding: 0; color: ${palette.text}; font: 400 14px/1.6 "${sans}", ui-sans-serif, system-ui, sans-serif; letter-spacing: -0.006em; overflow-wrap: break-word; -webkit-font-smoothing: antialiased; }
a { color: ${palette.link}; text-underline-offset: 2px; }
img { max-width: 100%; }
p { margin: 0 0 1em; }
p:last-child { margin-bottom: 0; }
h1, h2, h3 { margin: 1.2em 0 0.5em; line-height: 1.3; letter-spacing: -0.02em; }
h1 { font-size: 1.5em; } h2 { font-size: 1.25em; } h3 { font-size: 1.1em; }
h1:first-child, h2:first-child, h3:first-child { margin-top: 0; }
ul, ol { margin: 0 0 1em; padding-left: 1.6em; }
li > p { margin: 0; }
hr { border: 0; border-top: 1px solid ${palette.border}; margin: 1.4em 0; }
blockquote { margin: 0 0 1em; padding-left: 12px; border-left: 2px solid ${palette.border}; color: ${palette.muted}; }
code, kbd, samp, tt { font-family: "${mono}", ui-monospace, monospace; font-size: 0.92em; background: ${palette.surface}; border-radius: 4px; padding: 0.15em 0.35em; }
pre { font-family: "${mono}", ui-monospace, monospace; font-size: 12.5px; line-height: 1.6; margin: 0 0 1em; padding: 12px 14px; overflow-x: auto; background: ${palette.surface}; border: 1px solid ${palette.border}; border-radius: 8px; tab-size: 2; }
pre code { background: none; padding: 0; font-size: inherit; }
${isDesigned ? "" : `img { height: auto; } table { border-collapse: collapse; }`}
${isThemed ? "body *:not(a, blockquote, blockquote *) { color: inherit !important; } a, a * { color: inherit !important; }" : ""}
${showsHistory ? "" : `${HISTORY_SELECTORS} { display: none !important; }`}`
}

export function buildMailDocument({
  html,
  isDark,
  isDesigned,
  showsRemoteImages,
  showsHistory,
  remoteImageAttribute,
}: MailDocumentOptions) {
  const body = showsRemoteImages
    ? html.replaceAll(` ${remoteImageAttribute}="`, ' src="')
    : html
  return `<!doctype html><html><head><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="${toPolicy(showsRemoteImages)}"><meta name="referrer" content="no-referrer"><meta name="viewport" content="width=device-width"><base target="_blank"><style>${toStyles(isDark, isDesigned, showsHistory)}</style></head><body>${body}</body></html>`
}
