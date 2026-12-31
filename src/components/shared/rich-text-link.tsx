"use client"

import { useState } from "react"
import type { Editor } from "@tiptap/react"
import { LinkIcon } from "lucide-react"
import { useTranslations } from "next-intl"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"

type RichTextLinkProps = {
  editor: Editor
  isActive: boolean
}

function toLinkUrl(value: string) {
  const address = value.trim()
  if (/^(?:https?:\/\/|mailto:|tel:)/i.test(address)) return address
  return /^[^\s@/]+@[^\s@/]+$/.test(address)
    ? `mailto:${address}`
    : `https://${address}`
}

export function RichTextLink({ editor, isActive }: RichTextLinkProps) {
  const t = useTranslations("common.editor")
  const [isOpen, setIsOpen] = useState(false)
  const [address, setAddress] = useState("")

  function changeOpen(opens: boolean) {
    if (opens) setAddress(editor.getAttributes("link").href ?? "")
    setIsOpen(opens)
  }

  function apply() {
    if (!address.trim()) return
    const href = toLinkUrl(address)
    const chain = editor.chain().focus().extendMarkRange("link")
    if (editor.state.selection.empty && !isActive) {
      chain
        .insertContent({
          type: "text",
          text: address.trim(),
          marks: [{ type: "link", attrs: { href } }],
        })
        .run()
    } else {
      chain.setLink({ href }).run()
    }
    setIsOpen(false)
  }

  function remove() {
    editor.chain().focus().extendMarkRange("link").unsetLink().run()
    setIsOpen(false)
  }

  return (
    <Popover open={isOpen} onOpenChange={changeOpen}>
      <PopoverTrigger
        render={
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label={t("link")}
            title={t("link")}
            aria-pressed={isActive}
            className="rounded-md text-muted-foreground aria-pressed:bg-muted aria-pressed:text-foreground"
          />
        }
      >
        <LinkIcon />
      </PopoverTrigger>
      <PopoverContent align="start" className="w-80 rounded-md">
        <Input
          type="url"
          value={address}
          aria-label={t("linkAddress")}
          placeholder="https://"
          className="h-9 rounded-md"
          onChange={(event) => setAddress(event.target.value)}
          onKeyDown={(event) => {
            if (event.key !== "Enter") return
            event.preventDefault()
            event.stopPropagation()
            apply()
          }}
        />
        <div className="flex justify-end gap-2">
          {isActive && (
            <Button
              variant="ghost"
              size="sm"
              className="mr-auto rounded-md"
              onClick={remove}
            >
              {t("removeLink")}
            </Button>
          )}
          <Button
            size="sm"
            disabled={!address.trim()}
            className="rounded-md"
            onClick={apply}
          >
            {t("applyLink")}
          </Button>
        </div>
      </PopoverContent>
    </Popover>
  )
}
