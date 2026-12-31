"use client"

import { useMemo } from "react"
import Image from "next/image"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { renderAvatarArt } from "@/lib/avatar-library"
import type { ShellUser } from "@/modules/shell/@types"

type UserAvatarProps = {
  user: Pick<ShellUser, "id" | "image">
  size?: "default" | "lg"
}

const ART_SIZE = 80

const PHOTO_GRACE_MS = 800

export function UserAvatar({ user, size }: UserAvatarProps) {
  const art = useMemo(() => renderAvatarArt("thumbs", user.id), [user.id])

  return (
    <Avatar size={size}>
      {user.image && (
        <AvatarImage src={user.image} alt="" referrerPolicy="no-referrer" />
      )}
      <AvatarFallback
        delay={user.image ? PHOTO_GRACE_MS : undefined}
        className="overflow-hidden"
      >
        <Image
          src={art}
          alt=""
          width={ART_SIZE}
          height={ART_SIZE}
          unoptimized
          draggable={false}
          className="size-full"
        />
      </AvatarFallback>
    </Avatar>
  )
}
