import "server-only"
import { cacheLife } from "next/cache"
import { getDomain } from "tldts"
import { mailDomain } from "@/lib/mail-domain"
import type { SenderLogo } from "@/modules/inbox/@types"
import {
  SENDER_LOGO_API_ROUTE,
  SENDER_LOGO_FILES_ROUTE,
} from "@/modules/inbox/constants"
import { PERSONAL_MAIL_DOMAINS } from "@/modules/inbox/constants/personal-domains"
import { SENDER_BRANDS } from "@/modules/inbox/constants/sender-brands"
import {
  GOOGLE_DOMAIN,
  GOOGLE_PRODUCTS,
  SIBLING_PRODUCTS,
} from "@/modules/inbox/constants/sender-products"
import { isRelayAddress, isSharedAddress } from "@/server/providers/mail/senders"
import { findSenderLogo } from "@/server/providers/sender-logos"

const BRAND_BY_DOMAIN = new Map<string, string>(
  Object.entries(SENDER_BRANDS).flatMap(([brand, domains]) =>
    domains.map((domain) => [domain, brand] as const)
  )
)

function brandOf(domain: string) {
  const labels = domain.split(".")
  return labels
    .map((_, position) => BRAND_BY_DOMAIN.get(labels.slice(position).join(".")))
    .find(Boolean)
}

function googleProductOf(address: string) {
  if (mailDomain(address) !== GOOGLE_DOMAIN) return undefined
  const sender = address.trim().toLowerCase()
  return Object.entries(GOOGLE_PRODUCTS).find(([, prefixes]) =>
    prefixes.some((prefix) => sender.startsWith(prefix))
  )?.[0]
}

function siblingProductOf(name?: string | null) {
  const [product] = (name ?? "").trim().toLowerCase().split(/\s+/)
  return SIBLING_PRODUCTS.find((sibling) => sibling === product)
}

function logoFile(name: string): SenderLogo {
  return { kind: "image", src: `${SENDER_LOGO_FILES_ROUTE}/${name}.webp` }
}

function companyDomain(domain: string) {
  const company = getDomain(domain, { allowPrivateDomains: true })
  return company && !PERSONAL_MAIL_DOMAINS.includes(company)
    ? company
    : undefined
}

export function logoOf(
  address?: string | null,
  name?: string | null
): SenderLogo | undefined {
  if (!address) return undefined
  if (isRelayAddress(address)) return { kind: "relay" }

  if (isSharedAddress(address)) {
    const sibling = siblingProductOf(name)
    return sibling ? logoFile(sibling) : undefined
  }

  const domain = mailDomain(address)
  const brand = googleProductOf(address) ?? brandOf(domain)
  if (brand) return logoFile(brand)
  const company = companyDomain(domain)
  return company
    ? { kind: "image", src: `${SENDER_LOGO_API_ROUTE}/${company}` }
    : undefined
}

async function readCompanyLogo(domain: string) {
  "use cache"
  const { logo, isComplete } = await findSenderLogo(domain)
  if (logo) {
    cacheLife("weeks")
    return { image: new Uint8Array(logo), isComplete }
  }
  if (isComplete) cacheLife("days")
  else cacheLife("minutes")
  return { image: undefined, isComplete }
}

export async function getCompanyLogo(domain: string) {
  return companyDomain(domain) === domain ? readCompanyLogo(domain) : undefined
}
