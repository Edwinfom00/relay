"use client"

import Image from "@tiptap/extension-image"
import TextAlign from "@tiptap/extension-text-align"
import { Placeholder } from "@tiptap/extensions"
import { useEditor, type Editor } from "@tiptap/react"
import StarterKit from "@tiptap/starter-kit"

export type RichTextValue = {
  html: string
  text: string
  isEmpty: boolean
}

type UseRichTextEditorOptions = {
  id: string
  label: string
  placeholder: string
  content: string
  onChange: (value: RichTextValue) => void
  onImageRefused: () => void
}

const EMBEDDED_IMAGE_TYPES = [
  "image/png",
  "image/jpeg",
  "image/gif",
  "image/webp",
]

const EMBEDDED_IMAGE_MAX_BYTES = 5 * 1_000_000

export const EMBEDDED_IMAGE_ACCEPT = EMBEDDED_IMAGE_TYPES.join()

function readDataUrl(file: File) {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result))
    reader.onerror = () => reject(reader.error)
    reader.readAsDataURL(file)
  })
}

function pickImages(files?: FileList | null) {
  return Array.from(files ?? []).filter(({ type }) => type.startsWith("image/"))
}

export function useRichTextEditor({
  id,
  label,
  placeholder,
  content,
  onChange,
  onImageRefused,
}: UseRichTextEditorOptions) {
  async function insertImages(target: Editor, images: File[]) {
    for (const image of images) {
      const isAccepted =
        EMBEDDED_IMAGE_TYPES.includes(image.type) &&
        image.size <= EMBEDDED_IMAGE_MAX_BYTES
      const src = isAccepted
        ? await readDataUrl(image).catch(() => undefined)
        : undefined
      if (!src) onImageRefused()
      else if (!target.isDestroyed) {
        target.chain().focus().setImage({ src, alt: image.name }).run()
      }
    }
  }

  const editor = useEditor({
    immediatelyRender: false,
    content,
    extensions: [
      StarterKit.configure({
        heading: { levels: [1, 2, 3] },
        link: { openOnClick: false, defaultProtocol: "https" },
      }),
      Placeholder.configure({ placeholder }),
      Image.configure({ allowBase64: true }),
      TextAlign.configure({ types: ["heading", "paragraph"] }),
    ],
    editorProps: {
      attributes: {
        id,
        role: "textbox",
        "aria-multiline": "true",
        "aria-label": label,
        class: "rich-text min-h-28 px-5 py-3 outline-none",
      },
      handlePaste: (_, event) => {
        const images = pickImages(event.clipboardData?.files)
        const hasText = !!event.clipboardData?.types.includes("text/html")
        if (!editor || images.length === 0 || hasText) return false
        void insertImages(editor, images)
        return true
      },
      handleDrop: (_view, event, _slice, isMoved) => {
        const images = pickImages(event.dataTransfer?.files)
        if (!editor || isMoved || images.length === 0) return false
        event.preventDefault()
        void insertImages(editor, images)
        return true
      },
    },
    onUpdate: ({ editor: changed }) =>
      onChange({
        html: changed.getHTML(),
        text: changed.getText(),
        isEmpty:
          changed.getText().trim() === "" &&
          !changed.getHTML().includes("<img"),
      }),
  })

  return {
    editor,
    insertText: (text: string) =>
      editor?.chain().focus().insertContent({ type: "text", text }).run(),
    insertImages: (files: FileList | null) => {
      if (editor) void insertImages(editor, pickImages(files))
    },
  }
}
