export const AVATAR_STYLES = [
  "initials",
  "shapes",
  "thumbs",
  "disco",
  "stripes",
  "identicon",
  "rings",
] as const

export type AvatarStyle = (typeof AVATAR_STYLES)[number]

export const WORKSPACE_LOGO_MAX_LENGTH = 60_000

const AVATAR_PATTERN = /^avatar:([a-z]+):([a-z0-9-]{1,40})$/

const IMAGE_PATTERN =
  /^data:image\/(?:webp;base64,UklGR|png;base64,iVBORw0KGgo|jpeg;base64,\/9j\/)[A-Za-z0-9+/]*={0,2}$/

export function avatarLogo(style: AvatarStyle, seed: string) {
  return `avatar:${style}:${seed}`
}

export const DEFAULT_AVATAR_SEED = "relay"

export const DEFAULT_WORKSPACE_LOGO = avatarLogo(
  "initials",
  DEFAULT_AVATAR_SEED
)

export function parseAvatarLogo(logo?: string | null) {
  const [, styleName, seed] = logo?.match(AVATAR_PATTERN) ?? []
  const style = AVATAR_STYLES.find((candidate) => candidate === styleName)
  return style && seed ? { style, seed } : undefined
}

export function isLogoImage(logo: string) {
  return logo.length <= WORKSPACE_LOGO_MAX_LENGTH && IMAGE_PATTERN.test(logo)
}

export function isWorkspaceLogo(logo: string) {
  return !!parseAvatarLogo(logo) || isLogoImage(logo)
}
