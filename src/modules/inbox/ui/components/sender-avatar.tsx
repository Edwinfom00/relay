"use client"

import { useState } from "react"
import { UserRoundIcon } from "lucide-react"
import Image from "next/image"
import { RelayMark } from "@/components/shared/relay-mark"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { cn } from "@/lib/utils"
import type { SenderLogo } from "@/modules/inbox/@types"

type SenderAvatarProps = {
  person: string
  logo?: SenderLogo
  isUnread?: boolean
  size?: "sm" | "lg"
}

const LOGO_SIZE = 96

const TONES = [
  "bg-muted text-foreground",
  "bg-secondary text-secondary-foreground",
  "bg-primary text-primary-foreground",
  "bg-showcase text-secondary-foreground",
]

const WORD_START = /[\p{L}\p{N}]/u

function initialsOf(person: string) {
  return person
    .split("@")[0]
    .split(/[\s._-]+/)
    .flatMap((word) => word.match(WORD_START) ?? [])
    .slice(0, 2)
    .join("")
    .toUpperCase()
}

function toneOf(person: string) {
  const sum = Array.from(person.toLowerCase()).reduce(
    (total, letter) => total * 31 + (letter.codePointAt(0) ?? 0) >>> 0,
    0
  )
  return TONES[sum % TONES.length]
}

function SenderFace({ person, logo }: Pick<SenderAvatarProps, "person" | "logo">) {
  const [missingSrc, setMissingSrc] = useState<string>()

  if (logo?.kind === "relay") {
    return (
      <AvatarFallback className="bg-primary text-primary-foreground [&>svg]:size-6 group-data-[size=sm]/avatar:[&>svg]:size-3.5">
        <RelayMark />
      </AvatarFallback>
    )
  }

  return (
    <>
      <AvatarFallback className={cn(
          "app-item group-data-[size=sm]/avatar:text-[0.5625rem]",
          toneOf(person)
        )}>
        {initialsOf(person) || <UserRoundIcon className="size-4" />}
      </AvatarFallback>
      {logo && logo.src !== missingSrc && (
        <Image
          key={logo.src}
          src={logo.src}
          alt=""
          width={LOGO_SIZE}
          height={LOGO_SIZE}
          unoptimized
          draggable={false}
          onError={() => setMissingSrc(logo.src)}
          className="absolute inset-0 size-full rounded-full object-cover"
        />
      )}
    </>
  )
}

export function SenderAvatar({
  person,
  logo,
  isUnread = false,
  size = "lg",
}: SenderAvatarProps) {
  return (
    <span aria-hidden="true" className="relative flex shrink-0">
      <Avatar size={size}>
        <SenderFace person={person} logo={logo} />
      </Avatar>
      {isUnread && (
        <span className="absolute right-0 bottom-0 size-2.5 rounded-full bg-secondary ring-2 ring-background dark:md:ring-card" />
      )}
    </span>
  )
}
