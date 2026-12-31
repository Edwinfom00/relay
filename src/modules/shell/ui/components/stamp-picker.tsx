"use client"

import { useRef } from "react"
import { ImageUpIcon, ShuffleIcon } from "lucide-react"
import { useTranslations } from "next-intl"
import { toast } from "sonner"
import { WorkspaceAvatar } from "@/components/shared/workspace-avatar"
import { Button } from "@/components/ui/button"
import { useStampDesigner } from "@/hooks/use-stamp-designer"
import { LOGO_FILE_TYPES } from "@/lib/resize-logo"
import { avatarLogo, AVATAR_STYLES } from "@/lib/workspace-logo"

type StampPickerProps = {
  name: string
  nameSeed: string
  logo: string
  disabled: boolean
  onSelect: (logo: string) => void
}

export function StampPicker({
  name,
  nameSeed,
  logo,
  disabled,
  onSelect,
}: StampPickerProps) {
  const t = useTranslations("onboarding.workspace.avatar")
  const fileInputRef = useRef<HTMLInputElement>(null)
  const { selectedStyle, seed, shuffledSeed, shuffle, applyFile } =
    useStampDesigner({
      nameSeed,
      logo,
      onSelect,
      onUnreadable: () => toast.error(t("unreadable")),
    })

  return (
    <div
      role="group"
      aria-label={t("label")}
      className="flex flex-wrap items-center gap-1"
    >
      {AVATAR_STYLES.map((style) => (
        <button
          key={style}
          type="button"
          aria-label={t(`styles.${style}`)}
          aria-pressed={selectedStyle === style}
          disabled={disabled}
          onClick={() => onSelect(avatarLogo(style, seed))}
          className="rounded-md border-2 border-transparent p-0.5 outline-none transition-[border-color,scale] duration-200 hover:scale-110 focus-visible:ring-3 focus-visible:ring-ring/50 disabled:opacity-60 aria-pressed:border-secondary motion-reduce:transition-none"
        >
          <WorkspaceAvatar
            name={name}
            logo={avatarLogo(style, seed)}
            className="size-7"
          />
        </button>
      ))}
      <Button
        variant="outline"
        size="icon"
        aria-label={t("shuffle")}
        className="ml-1 rounded-md"
        disabled={disabled}
        onClick={shuffle}
      >
        <ShuffleIcon
          key={shuffledSeed}
          className="motion-safe:animate-in motion-safe:duration-500 motion-safe:spin-in-180"
        />
      </Button>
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
  )
}
