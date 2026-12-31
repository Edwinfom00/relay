"use client"

import { Fragment, useRef } from "react"
import { useEditorState, type Editor } from "@tiptap/react"
import { ChevronDownIcon, ImageIcon } from "lucide-react"
import { useTranslations } from "next-intl"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Kbd } from "@/components/ui/kbd"
import { Separator } from "@/components/ui/separator"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import { EMBEDDED_IMAGE_ACCEPT } from "@/hooks/use-rich-text-editor"
import {
  applyTextStyle,
  readTextStyle,
  RICH_TEXT_ACTIONS,
  TEXT_STYLES,
  type TextStyle,
} from "./rich-text-actions"
import { RichTextLink } from "./rich-text-link"

type RichTextToolbarProps = {
  editor: Editor
  onInsertImages: (files: FileList | null) => void
}

const BUTTON_CLASS_NAME =
  "rounded-md text-muted-foreground aria-pressed:bg-muted aria-pressed:text-foreground"

export function RichTextToolbar({
  editor,
  onInsertImages,
}: RichTextToolbarProps) {
  const t = useTranslations("common.editor")
  const imageInputRef = useRef<HTMLInputElement>(null)
  const state = useEditorState({
    editor,
    selector: ({ editor: current }) => ({
      style: readTextStyle(current),
      hasLink: current.isActive("link"),
      active: RICH_TEXT_ACTIONS.flat()
        .filter(({ isActive }) => isActive?.(current))
        .map(({ id }) => id),
      blocked: RICH_TEXT_ACTIONS.flat()
        .filter(({ canRun }) => canRun && !canRun(current))
        .map(({ id }) => id),
    }),
  })

  return (
    <div
      role="toolbar"
      aria-label={t("toolbar")}
      className="flex flex-wrap items-center gap-0.5"
    >
      <DropdownMenu>
        <DropdownMenuTrigger
          render={
            <Button
              variant="ghost"
              size="sm"
              aria-label={t("style")}
              className="rounded-md text-muted-foreground"
            />
          }
        >
          {t(`styles.${state.style}`)}
          <ChevronDownIcon data-icon="inline-end" />
        </DropdownMenuTrigger>
        <DropdownMenuContent align="start" className="w-40 rounded-md">
          <DropdownMenuRadioGroup
            value={state.style}
            onValueChange={(style) =>
              applyTextStyle(editor, style as TextStyle)
            }
          >
            {TEXT_STYLES.map((style) => (
              <DropdownMenuRadioItem key={style} value={style}>
                {t(`styles.${style}`)}
              </DropdownMenuRadioItem>
            ))}
          </DropdownMenuRadioGroup>
        </DropdownMenuContent>
      </DropdownMenu>
      {RICH_TEXT_ACTIONS.map((group) => (
        <Fragment key={group[0].id}>
          <Separator orientation="vertical" className="mx-1 my-auto h-4!" />
          {group.map(({ id, icon: Icon, keys, isActive, run }) => (
            <Tooltip key={id}>
              <TooltipTrigger
                render={
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    aria-label={t(`actions.${id}`)}
                    aria-pressed={isActive && state.active.includes(id)}
                    disabled={state.blocked.includes(id)}
                    className={BUTTON_CLASS_NAME}
                    onMouseDown={(event) => event.preventDefault()}
                    onClick={() => run(editor)}
                  />
                }
              >
                <Icon />
              </TooltipTrigger>
              <TooltipContent>
                {t(`actions.${id}`)}
                {keys && <Kbd>{t("shortcut", { keys })}</Kbd>}
              </TooltipContent>
            </Tooltip>
          ))}
        </Fragment>
      ))}
      <Separator orientation="vertical" className="mx-1 my-auto h-4!" />
      <RichTextLink editor={editor} isActive={state.hasLink} />
      <Button
        variant="ghost"
        size="icon-sm"
        aria-label={t("image")}
        title={t("image")}
        className={BUTTON_CLASS_NAME}
        onClick={() => imageInputRef.current?.click()}
      >
        <ImageIcon />
      </Button>
      <input
        ref={imageInputRef}
        type="file"
        multiple
        hidden
        accept={EMBEDDED_IMAGE_ACCEPT}
        onChange={(event) => {
          onInsertImages(event.target.files)
          event.target.value = ""
        }}
      />
    </div>
  )
}
