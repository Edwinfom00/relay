"use client"

import { useMemo, useState } from "react"
import { useTranslations } from "next-intl"
import {
  CodeBlock,
  CodeBlockContent,
  CodeBlockCopyButton,
  CodeBlockHeader,
  CodeBlockLine,
  CodeBlockTitle,
} from "@/components/ui/code-block"
import { useHighlightedCode } from "@/hooks/use-highlighted-code"
import {
  endsWithQuote,
  parseInline,
  parseMailText,
  withoutHistory,
  type InlinePart,
  type TextBlock,
} from "@/lib/mail-text"
import { HistoryToggle } from "./history-toggle"

type MailTextProps = {
  text: string
}

const LINK_CLASS_NAME =
  "text-secondary underline underline-offset-2 dark:text-foreground"

function InlineText({ kind, text }: InlinePart) {
  if (kind === "link") {
    return (
      <a
        href={text}
        target="_blank"
        rel="noopener noreferrer"
        className={LINK_CLASS_NAME}
      >
        {text}
      </a>
    )
  }
  if (kind === "address") {
    return (
      <a href={`mailto:${text}`} className={LINK_CLASS_NAME}>
        {text}
      </a>
    )
  }
  if (kind === "code") {
    return (
      <code className="rounded-sm bg-muted px-1 py-0.5 font-mono text-[0.92em]">
        {text}
      </code>
    )
  }
  if (kind === "strong") return <strong>{text}</strong>
  if (kind === "emphasis") return <em>{text}</em>
  return text
}

function FormattedText({ text }: MailTextProps) {
  return parseInline(text).map((part, index) => (
    <InlineText key={index} {...part} />
  ))
}

function MailCode({ code, language }: { code: string; language: string }) {
  const t = useTranslations("inbox.reading")
  const lines = useHighlightedCode(code, language)

  return (
    <CodeBlock size="sm" className="rounded-md">
      <CodeBlockHeader>
        <CodeBlockTitle>{language}</CodeBlockTitle>
        <CodeBlockCopyButton
          value={code}
          aria-label={t("copyCode")}
          className="ml-auto"
        />
      </CodeBlockHeader>
      <CodeBlockContent>
        {lines.map((line, index) => (
          <CodeBlockLine key={index}>{line}</CodeBlockLine>
        ))}
      </CodeBlockContent>
    </CodeBlock>
  )
}

function TextBlocks({ blocks }: { blocks: TextBlock[] }) {
  return blocks.map((block, index) => {
    if (block.kind === "code") return <MailCode key={index} {...block} />
    if (block.kind === "quote") {
      return (
        <blockquote
          key={index}
          className="flex flex-col gap-3 border-l-2 pl-3 text-muted-foreground"
        >
          <TextBlocks blocks={block.blocks} />
        </blockquote>
      )
    }
    return (
      <p
        key={index}
        className={
          block.kind === "signature"
            ? "wrap-anywhere whitespace-pre-wrap text-muted-foreground"
            : "wrap-anywhere whitespace-pre-wrap"
        }
      >
        <FormattedText text={block.text} />
      </p>
    )
  })
}

export function MailText({ text }: MailTextProps) {
  const [showsHistory, setShowsHistory] = useState(false)
  const blocks = useMemo(() => parseMailText(text), [text])
  const hasHistory = endsWithQuote(blocks)

  return (
    <div className="app-body flex flex-col gap-3">
      <TextBlocks
        blocks={
          hasHistory && !showsHistory
            ? withoutHistory(blocks)
            : blocks
        }
      />
      {hasHistory && (
        <HistoryToggle
          isShown={showsHistory}
          onToggle={() => setShowsHistory(!showsHistory)}
        />
      )}
    </div>
  )
}
