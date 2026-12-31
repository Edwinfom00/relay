import "server-only"
import sharp from "sharp"

const LOGO_SIZE = 96

const INSET_SIZE = 58

const SOURCE_SIZE_MIN = 48

const WORKING_SIZE = 256

const PIXELS_MAX = 4096 * 4096

const DEFAULT_DENSITY = 72

const DENSITY_MAX = 2_400

const SQUARE_TOLERANCE = 0.05

const FILLED_SHARE_MIN = 0.97

const PALE_LIGHTNESS = 235

const LIGHT_BACKDROP = "#ffffff"

const DARK_BACKDROP = "#18181b"

const CLEAR = { r: 0, g: 0, b: 0, alpha: 0 }

const SOURCE_FORMATS = ["svg", "png", "jpeg", "webp", "gif"]

async function readSource(source: Uint8Array) {
  const { format, width, height } = await sharp(source, {
    limitInputPixels: PIXELS_MAX,
  }).metadata()
  if (!SOURCE_FORMATS.includes(format)) return undefined

  const isVector = format === "svg"
  if (!isVector && Math.min(width, height) < SOURCE_SIZE_MIN) return undefined

  const scale = WORKING_SIZE / Math.max(width, height)
  const density = isVector
    ? Math.min(Math.max(DEFAULT_DENSITY * scale, 1), DENSITY_MAX)
    : DEFAULT_DENSITY
  return sharp(source, { density, limitInputPixels: PIXELS_MAX })
    .resize(WORKING_SIZE, WORKING_SIZE, { fit: "inside" })
    .ensureAlpha()
    .png()
    .toBuffer()
}

async function measure(image: Buffer) {
  const { data, info } = await sharp(image)
    .raw()
    .toBuffer({ resolveWithObject: true })
  const { width, height, channels } = info
  let circlePixels = 0
  let filledPixels = 0
  let opacity = 0
  let lightness = 0

  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      const offset = (y * width + x) * channels
      const alpha = data[offset + 3] / 255
      const isInCircle =
        Math.hypot((2 * x + 1) / width - 1, (2 * y + 1) / height - 1) < 0.98
      if (isInCircle) circlePixels += 1
      if (isInCircle && alpha > 0.95) filledPixels += 1
      opacity += alpha
      lightness +=
        alpha *
        (0.2126 * data[offset] +
          0.7152 * data[offset + 1] +
          0.0722 * data[offset + 2])
    }
  }

  return {
    isEmpty: opacity < 1,
    isPale: lightness / opacity > PALE_LIGHTNESS,
    fillsCircle:
      Math.abs(width / height - 1) < SQUARE_TOLERANCE &&
      filledPixels / circlePixels > FILLED_SHARE_MIN,
  }
}

export async function renderLogo(source: Uint8Array) {
  const drawn = await readSource(source)
  if (!drawn) return undefined

  const { isOpaque } = await sharp(drawn).stats()
  const logo = isOpaque
    ? drawn
    : await sharp(drawn).trim({ background: CLEAR }).png().toBuffer()
  const { isEmpty, isPale, fillsCircle } = await measure(logo)
  if (isEmpty) return undefined

  const size = fillsCircle ? LOGO_SIZE : INSET_SIZE
  const margin = (LOGO_SIZE - size) / 2
  const background = isPale && !isOpaque ? DARK_BACKDROP : LIGHT_BACKDROP
  const placed = await sharp(logo)
    .resize(size, size, { fit: "contain", background: CLEAR })
    .extend({
      top: margin,
      bottom: margin,
      left: margin,
      right: margin,
      background: CLEAR,
    })
    .png()
    .toBuffer()
  return sharp(placed).flatten({ background }).webp({ quality: 90 }).toBuffer()
}
