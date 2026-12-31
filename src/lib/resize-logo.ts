import { isLogoImage } from "@/lib/workspace-logo"

const LOGO_SIZE = 192

const MAX_FILE_BYTES = 10 * 1024 * 1024

const OUTPUT_FORMATS = [
  { type: "image/webp", quality: 0.86 },
  { type: "image/jpeg", quality: 0.82 },
]

export const LOGO_FILE_TYPES = ["image/png", "image/jpeg", "image/webp"]

export async function resizeLogo(file: File) {
  if (!LOGO_FILE_TYPES.includes(file.type) || file.size > MAX_FILE_BYTES) {
    return undefined
  }

  const bitmap = await createImageBitmap(file).catch(() => null)
  if (!bitmap) return undefined

  const canvas = document.createElement("canvas")
  canvas.width = LOGO_SIZE
  canvas.height = LOGO_SIZE
  const context = canvas.getContext("2d")
  if (!context) return undefined

  const side = Math.min(bitmap.width, bitmap.height)
  context.fillStyle = "white"
  context.fillRect(0, 0, LOGO_SIZE, LOGO_SIZE)
  context.drawImage(
    bitmap,
    (bitmap.width - side) / 2,
    (bitmap.height - side) / 2,
    side,
    side,
    0,
    0,
    LOGO_SIZE,
    LOGO_SIZE
  )
  bitmap.close()

  return OUTPUT_FORMATS.map(({ type, quality }) =>
    canvas.toDataURL(type, quality)
  ).find(isLogoImage)
}
