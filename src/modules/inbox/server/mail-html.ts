import "server-only"
import sanitizeHtml, { type Attributes, type IOptions } from "sanitize-html"
import { REMOTE_IMAGE_ATTRIBUTE } from "@/modules/inbox/constants/reading"

const REMOTE_URL = /^(?:https?:)?\/\//i

const EMBEDDED_IMAGE = /^data:image\/(?:png|jpe?g|gif|webp|avif);/i

const REMOTE_BACKGROUND = /url\(\s*(?:&quot;|["'])?\s*(?:https?:)?\/\//i

const VIEWPORT_HEIGHT = /(height\s*:\s*)[\d.]+[dls]?vh/gi

const DESIGN = /<table|\sbgcolor=|background(?:-color|-image)?\s*:/i

const HISTORY =
  /class="[^"]*(?:gmail_quote|yahoo_quoted|protonmail_quote|moz-cite-prefix)|type="cite"|id="(?:divRplyFwdMsg|appendonsend)"/i

const FORWARD = /-{5,}[^<>\n]{3,60}-{5,}/

const OPTIONS: IOptions = {
  allowedTags: [
    ...sanitizeHtml.defaults.allowedTags,
    "center",
    "del",
    "details",
    "font",
    "img",
    "ins",
    "picture",
    "strike",
    "style",
    "summary",
    "tt",
  ],
  allowVulnerableTags: true,
  allowedAttributes: {
    "*": [
      "align",
      "background",
      "bgcolor",
      "border",
      "class",
      "dir",
      "height",
      "id",
      "lang",
      "role",
      "style",
      "title",
      "valign",
      "width",
    ],
    a: ["href", "target", "rel"],
    blockquote: ["type", "cite"],
    col: ["span"],
    colgroup: ["span"],
    font: ["color", "face", "size"],
    img: ["src", "alt", "hspace", "vspace", REMOTE_IMAGE_ATTRIBUTE],
    ol: ["start", "type"],
    table: ["cellpadding", "cellspacing"],
    td: ["colspan", "rowspan", "nowrap"],
    th: ["colspan", "rowspan", "nowrap", "scope"],
    ul: ["type"],
  },
  allowedSchemes: ["http", "https", "mailto", "tel"],
  allowedSchemesByTag: { img: ["data"] },
  allowedSchemesAppliedToAttributes: ["href", "src", "cite", "background"],
  nonTextTags: ["script", "textarea", "option", "noscript", "title"],
  parseStyleAttributes: false,
}

const SENDABLE_OPTIONS: IOptions = {
  ...OPTIONS,
  allowedSchemesByTag: { img: ["http", "https", "data", "cid"] },
}

function readContentId(source: string) {
  const id = source.slice("cid:".length)
  try {
    return decodeURIComponent(id).toLowerCase()
  } catch {
    return id.toLowerCase()
  }
}

export function toSendableHtml(html: string) {
  const contentIds = new Set<string>()

  function collectImage(tagName: string, attribs: Attributes) {
    const source = attribs.src?.trim() ?? ""
    if (/^cid:/i.test(source)) contentIds.add(readContentId(source))
    return { tagName, attribs }
  }

  const sendable = sanitizeHtml(html, {
    ...SENDABLE_OPTIONS,
    transformTags: { body: "div", img: collectImage },
  })
  return { html: sendable, contentIds }
}

export function toSafeHtml(
  html: string,
  embeddedImageUrl: (contentId: string) => string | undefined
) {
  let hasRemoteImages = false

  function transformImage({ src = "", ...attributes }: Attributes) {
    delete attributes[REMOTE_IMAGE_ATTRIBUTE]
    const source = src.trim()
    if (REMOTE_URL.test(source)) {
      hasRemoteImages = true
      return {
        ...attributes,
        [REMOTE_IMAGE_ATTRIBUTE]: source.replace(/^\/\//, "https://"),
      }
    }
    if (EMBEDDED_IMAGE.test(source)) return { ...attributes, src: source }
    const url = /^cid:/i.test(source)
      ? embeddedImageUrl(readContentId(source))
      : undefined
    return url ? { ...attributes, src: url } : attributes
  }

  const safe = sanitizeHtml(html, {
    ...OPTIONS,
    transformTags: {
      a: (tagName, attributes) => ({
        tagName,
        attribs: {
          ...attributes,
          target: "_blank",
          rel: "noopener noreferrer",
        },
      }),
      body: "div",
      img: (tagName, attributes) => ({
        tagName,
        attribs: transformImage(attributes),
      }),
    },
  }).replace(VIEWPORT_HEIGHT, "$1auto")

  return {
    html: safe,
    hasRemoteImages:
      hasRemoteImages ||
      REMOTE_BACKGROUND.test(safe) ||
      /\sbackground="(?:https?:)?\/\//i.test(safe),
    hasHistory: HISTORY.test(safe) && !FORWARD.test(safe),
    isDesigned: DESIGN.test(safe),
  }
}
