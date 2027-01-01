import { markMatches } from "@/lib/contact-search"

type MatchedTextProps = {
  text: string
  query: string
}

export function MatchedText({ text, query }: MatchedTextProps) {
  return markMatches(text, query).map(({ text: part, isMatch }, index) =>
    isMatch ? (
      <mark
        key={index}
        className="bg-transparent font-semibold text-secondary dark:text-foreground dark:underline dark:underline-offset-2"
      >
        {part}
      </mark>
    ) : (
      <span key={index}>{part}</span>
    )
  )
}
