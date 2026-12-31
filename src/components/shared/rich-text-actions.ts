import type { Editor } from "@tiptap/react"
import {
  BoldIcon,
  CodeIcon,
  ItalicIcon,
  ListIcon,
  ListOrderedIcon,
  MinusIcon,
  Redo2Icon,
  RemoveFormattingIcon,
  SquareCodeIcon,
  StrikethroughIcon,
  TextAlignCenterIcon,
  TextAlignEndIcon,
  TextAlignStartIcon,
  TextQuoteIcon,
  UnderlineIcon,
  Undo2Icon,
  type LucideIcon,
} from "lucide-react"

export const TEXT_STYLES = ["paragraph", "title", "heading", "subheading"] as const

export type TextStyle = (typeof TEXT_STYLES)[number]

const HEADING_LEVELS = { title: 1, heading: 2, subheading: 3 } as const

export function readTextStyle(editor: Editor): TextStyle {
  return (
    TEXT_STYLES.find(
      (style) =>
        style !== "paragraph" &&
        editor.isActive("heading", { level: HEADING_LEVELS[style] })
    ) ?? "paragraph"
  )
}

export function applyTextStyle(editor: Editor, style: TextStyle) {
  const chain = editor.chain().focus()
  if (style === "paragraph") chain.setParagraph().run()
  else chain.setHeading({ level: HEADING_LEVELS[style] }).run()
}

type RichTextAction = {
  id:
    | "undo"
    | "redo"
    | "bold"
    | "italic"
    | "underline"
    | "strike"
    | "code"
    | "bulletList"
    | "orderedList"
    | "quote"
    | "codeBlock"
    | "divider"
    | "alignLeft"
    | "alignCenter"
    | "alignRight"
    | "clear"
  icon: LucideIcon
  keys?: string
  isActive?: (editor: Editor) => boolean
  canRun?: (editor: Editor) => boolean
  run: (editor: Editor) => void
}

export const RICH_TEXT_ACTIONS: RichTextAction[][] = [
  [
    {
      id: "undo",
      icon: Undo2Icon,
      keys: "Z",
      canRun: (editor) => editor.can().undo(),
      run: (editor) => editor.chain().focus().undo().run(),
    },
    {
      id: "redo",
      icon: Redo2Icon,
      keys: "⇧ Z",
      canRun: (editor) => editor.can().redo(),
      run: (editor) => editor.chain().focus().redo().run(),
    },
  ],
  [
    {
      id: "bold",
      icon: BoldIcon,
      keys: "B",
      isActive: (editor) => editor.isActive("bold"),
      run: (editor) => editor.chain().focus().toggleBold().run(),
    },
    {
      id: "italic",
      icon: ItalicIcon,
      keys: "I",
      isActive: (editor) => editor.isActive("italic"),
      run: (editor) => editor.chain().focus().toggleItalic().run(),
    },
    {
      id: "underline",
      icon: UnderlineIcon,
      keys: "U",
      isActive: (editor) => editor.isActive("underline"),
      run: (editor) => editor.chain().focus().toggleUnderline().run(),
    },
    {
      id: "strike",
      icon: StrikethroughIcon,
      keys: "⇧ S",
      isActive: (editor) => editor.isActive("strike"),
      run: (editor) => editor.chain().focus().toggleStrike().run(),
    },
    {
      id: "code",
      icon: CodeIcon,
      keys: "E",
      isActive: (editor) => editor.isActive("code"),
      run: (editor) => editor.chain().focus().toggleCode().run(),
    },
  ],
  [
    {
      id: "bulletList",
      icon: ListIcon,
      keys: "⇧ 8",
      isActive: (editor) => editor.isActive("bulletList"),
      run: (editor) => editor.chain().focus().toggleBulletList().run(),
    },
    {
      id: "orderedList",
      icon: ListOrderedIcon,
      keys: "⇧ 7",
      isActive: (editor) => editor.isActive("orderedList"),
      run: (editor) => editor.chain().focus().toggleOrderedList().run(),
    },
    {
      id: "quote",
      icon: TextQuoteIcon,
      keys: "⇧ B",
      isActive: (editor) => editor.isActive("blockquote"),
      run: (editor) => editor.chain().focus().toggleBlockquote().run(),
    },
    {
      id: "codeBlock",
      icon: SquareCodeIcon,
      isActive: (editor) => editor.isActive("codeBlock"),
      run: (editor) => editor.chain().focus().toggleCodeBlock().run(),
    },
    {
      id: "divider",
      icon: MinusIcon,
      run: (editor) => editor.chain().focus().setHorizontalRule().run(),
    },
  ],
  [
    {
      id: "alignLeft",
      icon: TextAlignStartIcon,
      isActive: (editor) =>
        !editor.isActive({ textAlign: "center" }) &&
        !editor.isActive({ textAlign: "right" }),
      run: (editor) => editor.chain().focus().unsetTextAlign().run(),
    },
    {
      id: "alignCenter",
      icon: TextAlignCenterIcon,
      isActive: (editor) => editor.isActive({ textAlign: "center" }),
      run: (editor) => editor.chain().focus().setTextAlign("center").run(),
    },
    {
      id: "alignRight",
      icon: TextAlignEndIcon,
      isActive: (editor) => editor.isActive({ textAlign: "right" }),
      run: (editor) => editor.chain().focus().setTextAlign("right").run(),
    },
    {
      id: "clear",
      icon: RemoveFormattingIcon,
      run: (editor) =>
        editor.chain().focus().unsetAllMarks().clearNodes().run(),
    },
  ],
]
