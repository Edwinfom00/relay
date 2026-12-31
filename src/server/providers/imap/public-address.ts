import "server-only"
import { lookup } from "node:dns/promises"
import { BlockList } from "node:net"

const PRIVATE_IPV4_RANGES: [string, number][] = [
  ["0.0.0.0", 8],
  ["10.0.0.0", 8],
  ["100.64.0.0", 10],
  ["127.0.0.0", 8],
  ["169.254.0.0", 16],
  ["172.16.0.0", 12],
  ["192.0.0.0", 24],
  ["192.0.2.0", 24],
  ["192.88.99.0", 24],
  ["192.168.0.0", 16],
  ["198.18.0.0", 15],
  ["198.51.100.0", 24],
  ["203.0.113.0", 24],
  ["224.0.0.0", 4],
  ["240.0.0.0", 4],
]

const EMBEDDING_IPV6_RANGES: [string, number][] = [
  ["2001::", 23],
  ["2001:db8::", 32],
  ["2002::", 16],
  ["3fff::", 20],
]

const privateIpv4 = new BlockList()
PRIVATE_IPV4_RANGES.forEach(([network, prefix]) =>
  privateIpv4.addSubnet(network, prefix, "ipv4")
)

const globalIpv6 = new BlockList()
globalIpv6.addSubnet("2000::", 3, "ipv6")

const reservedIpv6 = new BlockList()
EMBEDDING_IPV6_RANGES.forEach(([network, prefix]) =>
  reservedIpv6.addSubnet(network, prefix, "ipv6")
)

export function isPublicAddress(address: string, family: number) {
  if (family === 4) return !privateIpv4.check(address, "ipv4")
  return (
    globalIpv6.check(address, "ipv6") && !reservedIpv6.check(address, "ipv6")
  )
}

export async function resolvePublicAddress(host: string) {
  const addresses = await lookup(host, { all: true })
  const isPublic = addresses.every(({ address, family }) =>
    isPublicAddress(address, family)
  )
  if (!isPublic) return undefined
  const preferred = addresses.find(({ family }) => family === 4)
  return (preferred ?? addresses[0])?.address
}
