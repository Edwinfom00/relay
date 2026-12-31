"use client"

import { useRef, useState } from "react"
import { ImageUpIcon, ShuffleIcon } from "lucide-react"
import { useTranslations } from "next-intl"
import { toast } from "sonner"
import { WorkspaceAvatar } from "@/components/shared/workspace-avatar"
import { Button } from "@/components/ui/button"
import { LOGO_FILE_TYPES, resizeLogo } from "@/lib/resize-logo"
import { cn } from "@/lib/utils"
import {
  avatarLogo,
  AVATAR_STYLES,
  DEFAULT_AVATAR_SEED,
  parseAvatarLogo,
} from "@/lib/workspace-logo"

type StampDesignerProps = {
  name: string
  nameSeed: string
  logo: string
  disabled: boolean
  onSelect: (logo: string) => void
}

const SEED_LENGTH = 8

export function StampDesigner({
  name,
  nameSeed,
  logo,
  disabled,
  onSelect,
}: StampDesignerProps) {
  const t = useTranslations("onboarding.workspace.avatar")
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [isDropTarget, setIsDropTarget] = useState(false)
  const selected = parseAvatarLogo(logo)
  const [shuffledSeed, setShuffledSeed] = useState(
    selected && selected.style !== "initials" ? selected.seed : ""
  )
  const seed =
    shuffledSeed || nameSeed.replace(/-$/, "") || DEFAULT_AVATAR_SEED

  function shuffle() {
    const nextSeed = crypto.randomUUID().slice(0, SEED_LENGTH)
    setShuffledSeed(nextSeed)
    const style =
      selected && selected.style !== "initials" ? selected.style : "shapes"
    onSelect(avatarLogo(style, nextSeed))
  }

  async function applyFile(file?: File) {
    if (!file) return
    const image = await resizeLogo(file)
    if (image) onSelect(image)
    else toast.error(t("unreadable"))
  }

  return (
    <div
      role="group"
      aria-label={t("label")}
      className="flex size-full flex-col items-center justify-center gap-2 sm:flex-row sm:gap-6"
      onDragOver={(event) => {
        event.preventDefault()
        setIsDropTarget(true)
      }}
      onDragLeave={() => setIsDropTarget(false)}
      onDrop={(event) => {
        event.preventDefault()
        setIsDropTarget(false)
        void applyFile(event.dataTransfer.files[0])
      }}
    >
      <div
        key={logo}
        className={cn(
          "transition-transform duration-300 motion-safe:animate-stamp-press motion-reduce:transition-none",
          isDropTarget && "scale-110"
        )}
      >
        <WorkspaceAvatar
          name={name}
          logo={logo}
          className="size-20 -rotate-3 sm:size-32 xl:size-38"
        />
      </div>
      <div className="flex flex-col items-center gap-2 sm:items-start sm:gap-3">
        <p className="text-sm text-muted-foreground max-sm:sr-only">
          {t("description")}
        </p>
        <div className="grid grid-cols-4 gap-1">
          {AVATAR_STYLES.map((style) => (
            <button
              key={style}
              type="button"
              aria-label={t(`styles.${style}`)}
              aria-pressed={selected?.style === style}
              disabled={disabled}
              onClick={() => onSelect(avatarLogo(style, seed))}
              className="rounded-md border-2 border-transparent p-0.5 outline-none transition-[border-color,scale] duration-200 hover:scale-110 focus-visible:ring-3 focus-visible:ring-ring/50 disabled:opacity-60 aria-pressed:border-secondary motion-reduce:transition-none"
            >
              <WorkspaceAvatar
                name={name}
                logo={avatarLogo(style, seed)}
                className="size-8"
              />
            </button>
          ))}
          <button
            type="button"
            aria-label={t("shuffle")}
            title={t("shuffle")}
            disabled={disabled}
            onClick={shuffle}
            className="group/shuffle flex items-center justify-center rounded-md border bg-background outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50 disabled:opacity-60"
          >
            <ShuffleIcon
              key={shuffledSeed}
              aria-hidden="true"
              className="size-4 motion-safe:animate-in motion-safe:duration-500 motion-safe:spin-in-180"
            />
          </button>
        </div>
        <input
          ref={fileInputRef}
          type="file"
          accept={LOGO_FILE_TYPES.join(",")}
          aria-label={t("upload")}
          tabIndex={-1}
          className="hidden"
          onChange={(event) => {
            void applyFile(event.target.files?.[0])
            event.target.value = ""
          }}
        />
        <Button
          variant="outline"
          className="rounded-md"
          disabled={disabled}
          onClick={() => fileInputRef.current?.click()}
        >
          <ImageUpIcon data-icon="inline-start" />
          {t("upload")}
        </Button>
      </div>
    </div>
  )
}
