import { Avatar, Style } from "@dicebear/core"
import disco from "@dicebear/styles/disco.json"
import identicon from "@dicebear/styles/identicon.json"
import rings from "@dicebear/styles/rings.json"
import shapes from "@dicebear/styles/shapes.json"
import stripes from "@dicebear/styles/stripes.json"
import thumbs from "@dicebear/styles/thumbs.json"
import type { AvatarStyle } from "@/lib/workspace-logo"

const BLUE = "#155dfc"

const DEEP_BLUE = "#12398f"

const PALE_BLUE = "#dbe7ff"

const BLACK = "#000000"

const WHITE = "#ffffff"

const FULL_PALETTE = [BLUE, DEEP_BLUE, PALE_BLUE, BLACK, WHITE]

const STRONG_COLORS = [BLUE, DEEP_BLUE, BLACK]

const LIGHT_COLORS = [WHITE, PALE_BLUE]

type ArtStyle = Exclude<AvatarStyle, "initials">

const ART_RENDERERS: Record<ArtStyle, (seed: string) => string> = {
  shapes: createRenderer(shapes, {
    backgroundColor: STRONG_COLORS,
    shape1Color: FULL_PALETTE,
    shape2Color: FULL_PALETTE,
    shape3Color: FULL_PALETTE,
  }),
  thumbs: createRenderer(thumbs, {
    backgroundColor: STRONG_COLORS,
    shapeColor: LIGHT_COLORS,
  }),
  disco: createRenderer(disco, {
    backgroundColor: STRONG_COLORS,
    shapeColor: LIGHT_COLORS,
  }),
  stripes: createRenderer(stripes, {
    backgroundColor: STRONG_COLORS,
    stripeColor: LIGHT_COLORS,
  }),
  identicon: createRenderer(identicon, {
    backgroundColor: STRONG_COLORS,
    rowColor: LIGHT_COLORS,
    scale: 0.7,
  }),
  rings: createRenderer(rings, {
    backgroundColor: STRONG_COLORS,
    ringColor: LIGHT_COLORS,
    scale: 0.75,
  }),
}

function createRenderer(
  definition: ConstructorParameters<typeof Style>[0],
  options: Record<string, string[] | number>
) {
  const style = new Style(definition)
  return (seed: string) => {
    const svg = new Avatar(style, { seed, ...options }).toString()
    return `data:image/svg+xml,${encodeURIComponent(svg)}`
  }
}

export function renderAvatarArt(style: ArtStyle, seed: string) {
  return ART_RENDERERS[style](seed)
}
