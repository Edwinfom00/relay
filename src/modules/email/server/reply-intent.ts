import "server-only"
import { AUTOMATED_ADDRESS_PATTERN } from "@/modules/email/constants"
import {
  ANALYZED_TEXT_MAX_LENGTH,
  EXCERPT_MAX_LENGTH,
  HISTORY_HEADER_LINES,
  QUESTION_WORDS_MIN,
  WRAPPED_LINE_MIN_LENGTH,
  type ReplyIntent,
} from "@/modules/email/constants/reply-needs"

type AnalyzedMail = {
  senderAddress: string
  text: string
  isBulk: boolean
}

type ReplySignal = {
  intent: ReplyIntent
  excerpt: string
}

const AUTOMATED_ADDRESS = new RegExp(AUTOMATED_ADDRESS_PATTERN, "i")

const BULK_TEXT =
  /\bunsubscribe\b|\bopt[- ]out of\b|view (this email )?in (your |a )?browser|manage (your )?(email )?preferences|se d[ée]s(abonner|inscrire)|vous d[ée]s(abonner|inscrire)|\bd[ée]sabonnement\b|voir (cet e-?mail )?dans (votre |le )?navigateur/i

const QUOTED_LINE = /^\s*>/

const SIGNATURE_LINE = /^--\s?$/

const HISTORY_LINE =
  /^(on\s.{5,200}\swrote\s?:|le\s.{5,200}\sa [ée]crit\s?:|.{0,200}<[^<>\s]{1,100}@[^<>\s]{1,100}>.{0,60}:)$/i

const HISTORY_RULE =
  /^(_{10,}|-{2,}\s*(original message|forwarded message|message d['’]origine|message original|message transf[ée]r[ée]).*)$/i

const HISTORY_FROM = /^\*?(from|de)\s?:\*?\s/i

const HISTORY_FIELD = /^\*?(sent|date|to|subject|envoy[ée]|[àa]|objet)\s?:/i

const LINK = /(https?:\/\/|www\.)\S+/gi

const SENTENCE_END = /(?<=[.!?…？؟]["'”»)\]]?)\s+/

const QUESTION_END = /[?？؟]["'”»)\]]?$/

const WORD = /[\p{L}\p{N}]+(?:['’][\p{L}]+)?/gu

const SMALL_TALK =
  /^((hi|hello|hey|bonjour|salut|hallo)\b[^,!?]{0,40}[,!]?\s*)?(how (are|have) you\b.{0,25}|how('s| is) (it going|everything|life)\b.{0,20}|comment (vas|allez|va)[- ]?(tu|vous)?\b.{0,20}|(comment )?[çc]a va\b.{0,20}|tu vas bien\b.{0,10}|vous allez bien\b.{0,10})\s*[?？]$/i

const STANDING_OFFER =
  /\b(any|have|got|more|other) (more |other |further )?(questions?|concerns?|doubts?)\b|\bneed (any |more |some )?(help|assistance)\b|\bfeel free\b|\bdon['’]?t hesitate\b|\bdo not hesitate\b|n['’]h[ée]site[zr]? pas|\b(d['’]autres|des|une|la moindre) questions?\s*[?.!]?$|besoin d['’]aide/i

const REQUESTS = [
  /\b(could|can|would|will) you\b(?! (believe|imagine))/i,
  /\bwould you mind\b/i,
  /\bplease (also |kindly |just )?(send|confirm|reply|respond|answer|review|sign|check|share|advise|provide|fill|complete|approve|call|tell|let (me|us) know|get back|forward|resend|choose|pick|update me|have a look|take a look)\b/i,
  /\blet (me|us) know (if|whether|when|what|which|how|who|where|by|your|as soon|asap)\b/i,
  /\b(i|we) need (you to|your (answer|reply|feedback|approval|confirmation|input|signature|decision))\b/i,
  /\b(waiting for|look(ing)? forward to|await(ing)?) (your (reply|answer|response|feedback|confirmation|approval)|hearing (back )?from you)\b/i,
  /\b(pouvez|pourriez|pourrais|peux|veuillez)\b[- ]?(vous|tu)?\s+(me |nous |m['’]|n['’])?(envoyer|confirmer|r[ée]pondre|relire|signer|v[ée]rifier|partager|fournir|remplir|compl[ée]ter|valider|appeler|dire|indiquer|transmettre|renvoyer|choisir|regarder|donner|faire|tenir)\b/i,
  /\b(pouvez|pourriez)[- ]vous\b|\b(peux|pourrais)[- ]tu\b/i,
  /\bmerci de (bien vouloir )?(me |nous |m['’])?(envoyer|confirmer|r[ée]pondre|relire|signer|v[ée]rifier|partager|fournir|remplir|compl[ée]ter|valider|rappeler|dire|indiquer|transmettre|renvoyer|choisir|donner|faire|tenir|revenir)\b/i,
  /\b(dites|dis|faites|fais|tenez|tiens|redites|redis)[- ](moi|nous)\b/i,
  /\bdans l['’]attente de (votre|ta|vous|te)\b|\bj['’]attends (votre|ta) (r[ée]ponse|retour|confirmation)\b/i,
]

function isHistoryStart(lines: string[], index: number) {
  const line = lines[index].trim()
  if (HISTORY_RULE.test(line) || HISTORY_LINE.test(line)) return true
  if (HISTORY_FROM.test(line)) {
    return lines
      .slice(index + 1, index + HISTORY_HEADER_LINES)
      .some((next) => HISTORY_FIELD.test(next.trim()))
  }
  const wrapped = `${line} ${lines[index + 1]?.trim() ?? ""}`
  return /^(on|le)\s/i.test(line) && HISTORY_LINE.test(wrapped)
}

function readFreshLines(text: string) {
  const lines = text
    .slice(0, ANALYZED_TEXT_MAX_LENGTH)
    .replace(/\r\n?/g, "\n")
    .split("\n")
  const end = lines.findIndex(
    (line, index) => SIGNATURE_LINE.test(line) || isHistoryStart(lines, index)
  )
  return (end < 0 ? lines : lines.slice(0, end)).filter(
    (line) => !QUOTED_LINE.test(line)
  )
}

function readSentences(text: string) {
  const paragraphs: string[] = []
  let continues = false
  for (const line of readFreshLines(text)) {
    const words = line.replace(LINK, " ").replace(/\s+/g, " ").trim()
    if (continues && words) paragraphs[paragraphs.length - 1] += ` ${words}`
    else if (words) paragraphs.push(words)
    continues = words !== "" && line.trim().length >= WRAPPED_LINE_MIN_LENGTH
  }
  return paragraphs.flatMap((paragraph) => paragraph.split(SENTENCE_END))
}

function isQuestion(sentence: string) {
  const words = sentence.match(WORD) ?? []
  return (
    QUESTION_END.test(sentence) &&
    words.length >= QUESTION_WORDS_MIN &&
    !SMALL_TALK.test(sentence)
  )
}

function isRequest(sentence: string) {
  return REQUESTS.some((pattern) => pattern.test(sentence))
}

function toExcerpt(sentence: string) {
  const letters = Array.from(sentence)
  return letters.length > EXCERPT_MAX_LENGTH
    ? `${letters.slice(0, EXCERPT_MAX_LENGTH - 1).join("").trimEnd()}…`
    : sentence
}

export function readReplySignal({
  senderAddress,
  text,
  isBulk,
}: AnalyzedMail): ReplySignal | undefined {
  if (isBulk || !senderAddress || AUTOMATED_ADDRESS.test(senderAddress)) {
    return undefined
  }
  if (BULK_TEXT.test(text)) return undefined

  const sentences = readSentences(text).filter(
    (sentence) => !STANDING_OFFER.test(sentence)
  )
  const question = sentences.find(isQuestion)
  if (question) return { intent: "question", excerpt: toExcerpt(question) }
  const request = sentences.find(isRequest)
  return request ? { intent: "request", excerpt: toExcerpt(request) } : undefined
}
