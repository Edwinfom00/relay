"use client"

import { useRef, useState } from "react"
import {
  CarIcon,
  ClockIcon,
  CupSodaIcon,
  HandIcon,
  HashIcon,
  LeafIcon,
  LightbulbIcon,
  SearchIcon,
  SmileIcon,
  TrophyIcon,
  type LucideIcon,
} from "lucide-react"
import { useTranslations } from "next-intl"
import { Button } from "@/components/ui/button"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/components/ui/input-group"
import { Spinner } from "@/components/ui/spinner"
import { rememberEmoji, useEmojiPicker } from "@/hooks/use-emoji-picker"
import type { EmojiGroup } from "@/lib/emoji"

type EmojiPickerProps = {
  onSelect: (character: string) => void
}

const COLUMNS = 8

const SECTION_ICONS: Record<"recent" | EmojiGroup, LucideIcon> = {
  recent: ClockIcon,
  smileys: SmileIcon,
  people: HandIcon,
  nature: LeafIcon,
  food: CupSodaIcon,
  travel: CarIcon,
  activities: TrophyIcon,
  objects: LightbulbIcon,
  symbols: HashIcon,
}

const STEPS: Record<string, number> = {
  ArrowLeft: -1,
  ArrowRight: 1,
  ArrowUp: -COLUMNS,
  ArrowDown: COLUMNS,
}

export function EmojiPicker({ onSelect }: EmojiPickerProps) {
  const t = useTranslations("common.emoji")
  const {
    emoji,
    sections,
    section,
    query,
    isSearching,
    isLoading,
    hasFailed,
    retry,
    changeQuery,
    changeSection,
  } = useEmojiPicker()
  const searchRef = useRef<HTMLInputElement>(null)
  const gridRef = useRef<HTMLDivElement>(null)
  const [activeIndex, setActiveIndex] = useState(0)
  const [namedIndex, setNamedIndex] = useState<number>()
  const named = namedIndex === undefined ? undefined : emoji[namedIndex]

  function showFromStart() {
    setActiveIndex(0)
    setNamedIndex(undefined)
    gridRef.current?.parentElement?.scrollTo({ top: 0 })
  }

  function focusEmoji(index: number) {
    const target = gridRef.current?.children[index]
    if (target instanceof HTMLElement) target.focus()
  }

  function select(character: string) {
    rememberEmoji(character)
    onSelect(character)
  }

  return (
    <div className="flex w-76 max-w-full flex-col">
      <InputGroup className="h-9 rounded-md">
        <InputGroupAddon>
          <SearchIcon />
        </InputGroupAddon>
        <InputGroupInput
          ref={searchRef}
          autoFocus
          value={query}
          autoComplete="off"
          aria-label={t("search")}
          placeholder={t("search")}
          onChange={(event) => {
            changeQuery(event.target.value)
            showFromStart()
          }}
          onKeyDown={(event) => {
            if (event.nativeEvent.isComposing) return
            if (event.key === "ArrowDown") {
              event.preventDefault()
              focusEmoji(0)
            }
            if (event.key === "Enter") {
              event.preventDefault()
              if (isSearching && emoji[0]) select(emoji[0].character)
            }
          }}
        />
      </InputGroup>
      <p
        aria-hidden="true"
        className="app-meta truncate px-1 pt-2.5 pb-1 text-muted-foreground first-letter:uppercase"
      >
        {named?.label ??
          (isSearching ? t("results") : t(`sections.${section}`))}
      </p>
      <div className="h-56 overflow-y-auto overscroll-contain">
        {isLoading && (
          <div className="flex h-full items-center justify-center text-muted-foreground">
            <Spinner aria-label={t("loading")} />
          </div>
        )}
        {hasFailed && (
          <div className="flex h-full flex-col items-center justify-center gap-3">
            <p className="app-body text-muted-foreground">{t("failed")}</p>
            <Button
              variant="outline"
              size="sm"
              className="rounded-md"
              onClick={retry}
            >
              {t("retry")}
            </Button>
          </div>
        )}
        {isSearching && !isLoading && !hasFailed && emoji.length === 0 && (
          <p
            role="status"
            className="app-body flex h-full items-center justify-center text-muted-foreground"
          >
            {t("empty")}
          </p>
        )}
        <div
          ref={gridRef}
          role="group"
          aria-label={isSearching ? t("results") : t(`sections.${section}`)}
          className="grid grid-cols-8"
          onPointerLeave={() => setNamedIndex(undefined)}
          onKeyDown={(event) => {
            const step = STEPS[event.key]
            if (!step) return
            event.preventDefault()
            const next = activeIndex + step
            if (next < 0) searchRef.current?.focus()
            else focusEmoji(Math.min(next, emoji.length - 1))
          }}
        >
          {emoji.map(({ character, label }, index) => (
            <button
              key={character}
              type="button"
              aria-label={label}
              tabIndex={index === activeIndex ? 0 : -1}
              className="flex aspect-square items-center justify-center rounded-md text-[1.375rem] leading-none outline-none hover:bg-muted focus-visible:bg-muted focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset"
              onPointerEnter={() => setNamedIndex(index)}
              onFocus={() => {
                setActiveIndex(index)
                setNamedIndex(index)
              }}
              onClick={() => select(character)}
            >
              {character}
            </button>
          ))}
        </div>
      </div>
      <div
        role="group"
        aria-label={t("sectionsLabel")}
        className="mt-2 flex justify-between border-t pt-2"
      >
        {sections.map((option) => {
          const Icon = SECTION_ICONS[option]

          return (
            <Button
              key={option}
              variant="ghost"
              size="icon-sm"
              title={t(`sections.${option}`)}
              aria-label={t(`sections.${option}`)}
              aria-pressed={!isSearching && option === section}
              className="rounded-md text-muted-foreground aria-pressed:bg-secondary aria-pressed:text-secondary-foreground"
              onClick={() => {
                changeSection(option)
                showFromStart()
              }}
            >
              <Icon />
            </Button>
          )
        })}
      </div>
    </div>
  )
}
