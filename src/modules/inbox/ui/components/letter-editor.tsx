"use client"

import { EditorContent, type Editor } from "@tiptap/react"
import { RichTextToolbar } from "@/components/shared/rich-text-toolbar"

type LetterEditorProps = {
  editor: Editor | null
  isFormatting: boolean
  insertImages: (files: FileList | null) => void
  children?: React.ReactNode
}

export function LetterEditor({
  editor,
  isFormatting,
  insertImages,
  children,
}: LetterEditorProps) {
  return (
    <>
      <EditorContent editor={editor} />
      {children}
      {editor && isFormatting && (
        <div className="sticky bottom-2 mx-auto mb-2 w-fit max-w-[calc(100%-1.5rem)] overflow-x-auto rounded-md border bg-popover p-1 shadow-md motion-safe:animate-in motion-safe:duration-200 motion-safe:fade-in motion-safe:slide-in-from-bottom-2 *:flex-nowrap">
          <RichTextToolbar editor={editor} onInsertImages={insertImages} />
        </div>
      )}
    </>
  )
}
