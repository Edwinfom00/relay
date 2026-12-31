import { useMemo } from "react"
import Image from "next/image"
import { renderAvatarArt } from "@/lib/avatar-library"
import { cn } from "@/lib/utils"
import { parseAvatarLogo } from "@/lib/workspace-logo"

type WorkspaceAvatarProps = {
  name: string
  logo?: string | null
  className?: string
}

const IMAGE_SIZE = 192

function workspaceInitials(name: string) {
  return name
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => Array.from(word)[0])
    .join("")
    .toUpperCase()
}

function InitialsArt({ name }: Pick<WorkspaceAvatarProps, "name">) {
  return (
    <svg viewBox="0 0 100 100" className="size-full">
      <rect
        x="11"
        y="11"
        width="78"
        height="78"
        className="fill-none stroke-current opacity-50"
        strokeWidth="1"
      />
      <text
        x="50"
        y="52"
        textAnchor="middle"
        dominantBaseline="central"
        className="fill-current font-heading text-[38px] tracking-[-0.04em]"
      >
        {workspaceInitials(name) || "?"}
      </text>
    </svg>
  )
}

export function WorkspaceAvatar({
  name,
  logo,
  className,
}: WorkspaceAvatarProps) {
  const avatar = parseAvatarLogo(logo)
  const style = avatar?.style
  const seed = avatar?.seed
  const art = useMemo(
    () =>
      style && seed && style !== "initials"
        ? renderAvatarArt(style, seed)
        : undefined,
    [style, seed]
  )
  const upload = avatar ? undefined : logo
  const image = art ?? upload

  return (
    <span
      aria-hidden="true"
      className={cn(
        "stamp-edge relative flex aspect-square shrink-0 items-center justify-center overflow-hidden",
        upload ? "bg-muted" : "bg-secondary text-secondary-foreground",
        className
      )}
    >
      {image ? (
        <Image
          src={image}
          alt=""
          width={IMAGE_SIZE}
          height={IMAGE_SIZE}
          unoptimized
          draggable={false}
          className={cn("size-full object-cover", upload && "p-[9%]")}
        />
      ) : (
        <InitialsArt name={name} />
      )}
    </span>
  )
}
