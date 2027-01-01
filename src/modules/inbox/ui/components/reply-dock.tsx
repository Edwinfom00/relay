"use client"

import { useEffect, useEffectEvent, useRef, useState } from "react"
import {
  CalendarClockIcon,
  EyeIcon,
  PaperclipIcon,
  PencilIcon,
  SendHorizontalIcon,
  SmileIcon,
  Trash2Icon,
  TypeIcon,
} from "lucide-react"
import { useTranslations } from "next-intl"
import { EmojiPicker } from "@/components/shared/emoji-picker"
import { Button } from "@/components/ui/button"
import { Spinner } from "@/components/ui/spinner"
import { Kbd } from "@/components/ui/kbd"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import { cn } from "@/lib/utils"
import { COMPOSER_KEYS } from "@/modules/inbox/constants/reading"
import type { ComposeReplyControls } from "@/modules/inbox/hooks/use-compose-reply"
import { PanelButton } from "./panel-button"
import { SendLaterMenu } from "./send-later-menu"

type ReplyDockProps = Pick<
  ComposeReplyControls,
  | "editor"
  | "insertText"
  | "isPending"
  | "isScheduling"
  | "schedule"
  | "isReady"
  | "isPreviewing"
  | "isFormatting"
  | "draftStatus"
  | "togglePreview"
  | "toggleFormatting"
  | "addFiles"
> & {
  onDiscard: () => void
}

const TOGGLE_CLASS_NAME =
  "aria-pressed:bg-muted aria-pressed:text-foreground"

export function ReplyDock({
  editor,
  insertText,
  isPending,
  isScheduling,
  schedule,
  isReady,
  isPreviewing,
  isFormatting,
  draftStatus,
  togglePreview,
  toggleFormatting,
  addFiles,
  onDiscard,
}: ReplyDockProps) {
  const t = useTranslations("inbox.reply")
  const tSchedule = useTranslations("inbox.schedule")
  const dockRef = useRef<HTMLDivElement>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [choosesEmoji, setChoosesEmoji] = useState(false)
  const [choosesTime, setChoosesTime] = useState(false)
  const hasDraftProblem = draftStatus === "failed" || draftStatus === "tooLarge"

  const variant = isReady ? "secondary" : "default"

  const runKey = useEffectEvent((event: KeyboardEvent) => {
    const form = dockRef.current?.closest("form")
    if (!event.altKey || event.ctrlKey || event.metaKey) return
    if (!(event.target instanceof Node) || !form?.contains(event.target)) return
    const pressed = /^[a-z]$/i.test(event.key)
      ? event.key.toLowerCase()
      : event.code.replace("Key", "").toLowerCase()
    const run = {
      [COMPOSER_KEYS.format]: isPreviewing ? undefined : toggleFormatting,
      [COMPOSER_KEYS.emoji]: isPreviewing
        ? undefined
        : () => setChoosesEmoji(true),
      [COMPOSER_KEYS.attach]: () => fileInputRef.current?.click(),
      [COMPOSER_KEYS.preview]: togglePreview,
      [COMPOSER_KEYS.schedule]: () => setChoosesTime(true),
    }[pressed]
    if (!run) return
    event.preventDefault()
    run()
  })

  useEffect(() => {
    const listen = (event: KeyboardEvent) => runKey(event)
    window.addEventListener("keydown", listen)
    return () => window.removeEventListener("keydown", listen)
  }, [])

  return (
    <div
      ref={dockRef}
      className="flex shrink-0 flex-wrap items-center gap-0.5 border-t p-2"
    >
      <PanelButton
        label={t("format")}
        shortcut={t("dockShortcut", { key: COMPOSER_KEYS.format.toUpperCase() })}
        aria-pressed={isFormatting}
        disabled={isPreviewing}
        className={TOGGLE_CLASS_NAME}
        onClick={toggleFormatting}
      >
        <TypeIcon />
      </PanelButton>
      <Popover open={choosesEmoji} onOpenChange={setChoosesEmoji}>
        <PopoverTrigger
          disabled={isPreviewing}
          render={
            <Button
              variant="ghost"
              size="icon"
              aria-label={t("emoji")}
              title={`${t("emoji")} (${t("dockShortcut", { key: COMPOSER_KEYS.emoji.toUpperCase() })})`}
              className="rounded-md text-muted-foreground"
            />
          }
        >
          <SmileIcon />
        </PopoverTrigger>
        <PopoverContent
          side="top"
          align="start"
          sideOffset={6}
          finalFocus={() => editor?.view.dom ?? true}
          className="w-fit rounded-md p-1.5"
        >
          <EmojiPicker
            onSelect={(character) => {
              insertText(character)
              setChoosesEmoji(false)
            }}
          />
        </PopoverContent>
      </Popover>
      <PanelButton
        label={t("attach")}
        shortcut={t("dockShortcut", { key: COMPOSER_KEYS.attach.toUpperCase() })}
        onClick={() => fileInputRef.current?.click()}
      >
        <PaperclipIcon />
      </PanelButton>
      <input
        ref={fileInputRef}
        type="file"
        multiple
        hidden
        onChange={(event) => {
          addFiles(event.target.files)
          event.target.value = ""
        }}
      />
      <PanelButton
        label={isPreviewing ? t("edit") : t("preview")}
        shortcut={t("dockShortcut", { key: COMPOSER_KEYS.preview.toUpperCase() })}
        onClick={togglePreview}
      >
        {isPreviewing ? <PencilIcon /> : <EyeIcon />}
      </PanelButton>
      <div className="ml-auto flex items-center gap-1">
        <span
          role="status"
          className={cn(
            "app-meta px-1 text-right text-muted-foreground",
            hasDraftProblem && "text-destructive"
          )}
        >
          {draftStatus !== "idle" && t(`draft.${draftStatus}`)}
        </span>
        <PanelButton
          label={t("discard")}
          className="hover:text-destructive"
          onClick={onDiscard}
        >
          <Trash2Icon />
        </PanelButton>
        <div className="ml-1 flex">
          <Button
            type="submit"
            size="lg"
            variant={variant}
            disabled={isPending}
            className="gap-2 rounded-md rounded-r-none px-3.5"
          >
            {isPending && <Spinner data-icon="inline-start" />}
            {isPending
              ? isScheduling
                ? tSchedule("scheduling")
                : t("sending")
              : t("send")}
            <Kbd className="bg-transparent px-0 text-current opacity-70 @max-md:hidden">
              {t("shortcut")}
            </Kbd>
            <SendHorizontalIcon
              data-icon="inline-end"
              className="motion-safe:transition-transform motion-safe:group-hover/button:translate-x-0.5"
            />
          </Button>
          <SendLaterMenu
            side="top"
            isOpen={choosesTime}
            onOpenChange={setChoosesTime}
            onPick={schedule}
            trigger={
              <Button
                size="icon-lg"
                variant={variant}
                disabled={isPending}
                aria-label={tSchedule("action")}
                title={`${tSchedule("action")} (${t("dockShortcut", { key: COMPOSER_KEYS.schedule.toUpperCase() })})`}
                className="ml-px rounded-md rounded-l-none"
              />
            }
          >
            <CalendarClockIcon className="motion-safe:transition-transform motion-safe:group-hover/button:rotate-6" />
          </SendLaterMenu>
        </div>
      </div>
    </div>
  )
}
