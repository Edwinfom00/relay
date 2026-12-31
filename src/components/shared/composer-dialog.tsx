"use client"

import { ChevronRightIcon, XIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"

type ComposerDialogProps = {
  isOpen: boolean
  isPending: boolean
  context: React.ReactNode
  title: string
  description: string
  closeLabel: string
  focusId: string
  onClose: () => void
  onClosed: () => void
  children: React.ReactNode
}

export function ComposerDialog({
  isOpen,
  isPending,
  context,
  title,
  description,
  closeLabel,
  focusId,
  onClose,
  onClosed,
  children,
}: ComposerDialogProps) {
  return (
    <Dialog
      open={isOpen}
      onOpenChange={(nextOpen) => {
        if (!nextOpen && !isPending) onClose()
      }}
      onOpenChangeComplete={(nextOpen) => {
        if (!nextOpen) onClosed()
      }}
    >
      <DialogContent
        showCloseButton={false}
        initialFocus={() => document.getElementById(focusId)}
        className="top-4 flex max-h-[calc(100svh-2rem)] translate-y-0 flex-col gap-0 overflow-hidden rounded-md p-0 sm:top-[12%] sm:max-h-[80svh] sm:max-w-2xl"
      >
        <DialogHeader className="shrink-0 flex-row items-center gap-1.5 px-4 pt-4 pb-2">
          <span className="app-item flex h-7 min-w-0 items-center gap-1.5 rounded-md border bg-muted/40 pr-2.5 pl-1.5">
            {context}
          </span>
          <ChevronRightIcon
            aria-hidden="true"
            className="size-3.5 shrink-0 text-muted-foreground"
          />
          <DialogTitle className="app-item shrink-0">{title}</DialogTitle>
          <DialogDescription className="sr-only">
            {description}
          </DialogDescription>
          <DialogClose
            disabled={isPending}
            render={
              <Button
                variant="ghost"
                size="icon-sm"
                aria-label={closeLabel}
                className="ml-auto rounded-md text-muted-foreground"
              />
            }
          >
            <XIcon />
          </DialogClose>
        </DialogHeader>
        {children}
      </DialogContent>
    </Dialog>
  )
}
