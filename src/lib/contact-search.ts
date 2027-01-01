import { searchTerms } from "./search-terms"

type SearchedContact = {
  name: string
  address: string
  isFavorite: boolean
}

type TextPart = {
  text: string
  isMatch: boolean
}

const WORD_START_SCORE = 3

const CONTAINED_SCORE = 1

const FAVORITE_SCORE = 2

const WORD_CHARACTER = /[\p{L}\p{N}]/u

function fold(text: string) {
  return text
    .split("")
    .map((character) => character.normalize("NFD")[0].toLowerCase()[0])
    .join("")
}

function foldedTerms(query: string) {
  return searchTerms(query).map(fold)
}

function scoreTerm(text: string, term: string) {
  let position = text.indexOf(term)
  if (position < 0) return 0
  while (position >= 0) {
    if (position === 0 || !WORD_CHARACTER.test(text[position - 1])) {
      return WORD_START_SCORE
    }
    position = text.indexOf(term, position + 1)
  }
  return CONTAINED_SCORE
}

export function rankContacts<TContact extends SearchedContact>(
  contacts: TContact[],
  query: string
) {
  const terms = foldedTerms(query)
  return contacts
    .map((contact) => {
      const name = fold(contact.name)
      const address = fold(contact.address)
      const scores = terms.map((term) =>
        Math.max(scoreTerm(name, term), scoreTerm(address, term))
      )
      const total = scores.reduce((sum, score) => sum + score, 0)
      return {
        contact,
        score: scores.includes(0)
          ? 0
          : total + (contact.isFavorite ? FAVORITE_SCORE : 0),
      }
    })
    .filter(({ score }) => score > 0)
    .sort((first, second) => second.score - first.score)
    .map(({ contact }) => contact)
}

export function markMatches(text: string, query: string): TextPart[] {
  const folded = fold(text)
  const marked = new Set<number>()
  for (const term of foldedTerms(query)) {
    const position = folded.indexOf(term)
    if (position < 0) continue
    for (let offset = 0; offset < term.length; offset += 1) {
      marked.add(position + offset)
    }
  }

  const parts: TextPart[] = []
  text.split("").forEach((character, index) => {
    const isMatch = marked.has(index)
    const last = parts.at(-1)
    if (last?.isMatch === isMatch) last.text += character
    else parts.push({ text: character, isMatch })
  })
  return parts
}
