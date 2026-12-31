import { DEFAULT_LOCALE, isLocale, type Locale } from "./config"

function parseAcceptLanguage(header: string) {
  return header
    .split(",")
    .map((part) => {
      const [tag, ...params] = part.trim().split(";")
      const quality = params
        .map((param) => param.trim())
        .find((param) => param.startsWith("q="))
      return {
        language: tag.toLowerCase().split("-")[0],
        quality: quality ? Number(quality.slice(2)) : 1,
      }
    })
    .filter(({ language, quality }) => language && quality > 0)
    .sort((a, b) => b.quality - a.quality)
}

export function negotiateLocale(
  cookieLocale: string | undefined,
  acceptLanguage: string | null
): Locale {
  if (isLocale(cookieLocale)) return cookieLocale
  if (!acceptLanguage) return DEFAULT_LOCALE

  const match = parseAcceptLanguage(acceptLanguage).find(({ language }) =>
    isLocale(language)
  )
  return isLocale(match?.language) ? match.language : DEFAULT_LOCALE
}
