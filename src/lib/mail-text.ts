export type TextBlock =
  | { kind: "text"; text: string }
  | { kind: "code"; code: string; language: string }
  | { kind: "quote"; blocks: TextBlock[] }
  | { kind: "signature"; text: string }

export type InlinePart = {
  kind: "text" | "link" | "address" | "code" | "strong" | "emphasis"
  text: string
}

const FENCE = /^\s*```\s*([\w+#-]*)\s*$/

const QUOTE = /^>/

const SIGNATURE = /^-- ?$/

const QUOTE_DEPTH_MAX = 6

const QUOTE_INTRO_MAX_LENGTH = 200

const INLINE =
  /(https?:\/\/[^\s<>"]+|[\w.+-]{1,64}@[\w-]{1,63}(?:\.[\w-]{1,63})+|`[^`\n]+`|\*\*[^*\n]+\*\*|(?<!\w)_[^_\n]+_(?!\w))/

const TRAILING_PUNCTUATION = /[).,;:!?\]}'*]+$/

function takeWhile(lines: string[], start: number, pattern: RegExp) {
  let end = start
  while (end < lines.length && pattern.test(lines[end])) end += 1
  return end
}

function readBlocks(lines: string[], depth: number): TextBlock[] {
  const blocks: TextBlock[] = []
  let pending: string[] = []

  function flush() {
    const text = pending.join("\n").replace(/^\n+|\s+$/g, "")
    if (text) blocks.push({ kind: "text", text })
    pending = []
  }

  let index = 0
  while (index < lines.length) {
    const line = lines[index]
    const fence = FENCE.exec(line)
    const closing = fence
      ? lines.findIndex(
          (candidate, position) =>
            position > index && candidate.trim() === "```"
        )
      : -1

    if (fence && closing > index) {
      flush()
      blocks.push({
        kind: "code",
        language: fence[1] || "text",
        code: lines.slice(index + 1, closing).join("\n"),
      })
      index = closing + 1
    } else if (QUOTE.test(line) && depth < QUOTE_DEPTH_MAX) {
      flush()
      const end = takeWhile(lines, index, QUOTE)
      const quoted = lines
        .slice(index, end)
        .map((quotedLine) => quotedLine.replace(/^> ?/, ""))
      blocks.push({ kind: "quote", blocks: readBlocks(quoted, depth + 1) })
      index = end
    } else if (SIGNATURE.test(line) && depth === 0) {
      flush()
      const text = lines
        .slice(index + 1)
        .join("\n")
        .trim()
      if (text) blocks.push({ kind: "signature", text })
      index = lines.length
    } else {
      pending.push(line)
      index += 1
    }
  }
  flush()
  return blocks
}

export function parseMailText(text: string) {
  return readBlocks(text.split(/\r?\n/), 0)
}

export function endsWithQuote(blocks: TextBlock[]) {
  const written = blocks.filter(({ kind }) => kind !== "signature")
  return written.length > 1 && written.at(-1)?.kind === "quote"
}

function withoutIntro(text: string) {
  const start = text.lastIndexOf("\n\n") + 1
  const lastParagraph = text.slice(start).trim()
  return lastParagraph.endsWith(":") &&
    lastParagraph.length <= QUOTE_INTRO_MAX_LENGTH
    ? text.slice(0, start).trimEnd()
    : text
}

export function withoutHistory(blocks: TextBlock[]) {
  const history = blocks.findLastIndex(({ kind }) => kind === "quote")
  return blocks.flatMap((block, index): TextBlock[] => {
    if (index === history) return []
    if (index !== history - 1 || block.kind !== "text") return [block]
    const text = withoutIntro(block.text)
    return text ? [{ kind: "text", text }] : []
  })
}

function toInlinePart(match: string): InlinePart[] {
  if (match.startsWith("`")) {
    return [{ kind: "code", text: match.slice(1, -1) }]
  }
  if (match.startsWith("**")) {
    return [{ kind: "strong", text: match.slice(2, -2) }]
  }
  if (/^https?:/.test(match)) {
    const trailing = TRAILING_PUNCTUATION.exec(match)?.[0] ?? ""
    return [
      { kind: "link", text: match.slice(0, match.length - trailing.length) },
      { kind: "text", text: trailing },
    ]
  }
  return match.startsWith("_") && match.endsWith("_")
    ? [{ kind: "emphasis", text: match.slice(1, -1) }]
    : [{ kind: "address", text: match }]
}

export function parseInline(text: string): InlinePart[] {
  return text
    .split(INLINE)
    .flatMap((part, index): InlinePart[] =>
      index % 2 === 0 ? [{ kind: "text", text: part }] : toInlinePart(part)
    )
    .filter((part) => part.text)
}
