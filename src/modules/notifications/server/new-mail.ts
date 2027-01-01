import "server-only"
import { and, asc, desc, eq, exists, gte, inArray, ne, sql } from "drizzle-orm"
import { db } from "@/db"
import { mailFolder, mailMessage, mailMessageFolder } from "@/db/mail-schema"
import { mailbox } from "@/db/mailbox-schema"
import { errorCode } from "@/lib/error-code"
import type { Locale } from "@/lib/i18n/config"
import { createNotificationTranslator } from "@/lib/i18n/translator"
import { arrivalUrl, type MailArrival } from "@/lib/mail-arrival"
import {
  FRESH_MAIL_MS,
  SEPARATE_NOTICES_MAX,
  SNIPPET_MAX_LENGTH,
  SUBJECT_MAX_LENGTH,
  SUMMARY_SENDERS_MAX,
  TITLE_MAX_LENGTH,
} from "@/modules/notifications/constants"
import {
  getPushPublicKey,
  mustAlwaysShow,
  sendPush,
} from "@/server/providers/web-push"
import {
  forgetEndpoint,
  listMailboxSubscribers,
  type Subscriber,
} from "./push-subscriptions"

type WokenThreads = {
  userId: string
  mailboxId: string
  threadIds: string[]
}

type NoticeKind = "arrived" | "woken"

const ANNOUNCED_FIELDS = {
  id: mailMessage.id,
  workspaceId: mailMessage.workspaceId,
  provider: mailbox.provider,
  address: mailbox.address,
  senderName: mailMessage.senderName,
  senderAddress: mailMessage.senderAddress,
  subject: mailMessage.subject,
  snippet: mailMessage.snippet,
}

function listWokenMail(mailboxId: string, threadIds: string[]) {
  const isInInbox = exists(
    db
      .select({ id: mailFolder.id })
      .from(mailMessageFolder)
      .innerJoin(mailFolder, eq(mailFolder.id, mailMessageFolder.folderId))
      .where(
        and(
          eq(mailMessageFolder.messageId, mailMessage.id),
          eq(mailFolder.kind, "inbox")
        )
      )
  )
  return db
    .selectDistinctOn([mailMessage.providerThreadId], ANNOUNCED_FIELDS)
    .from(mailMessage)
    .innerJoin(mailbox, eq(mailbox.id, mailMessage.mailboxId))
    .where(
      and(
        eq(mailMessage.mailboxId, mailboxId),
        inArray(mailMessage.providerThreadId, threadIds),
        isInInbox
      )
    )
    .orderBy(mailMessage.providerThreadId, desc(mailMessage.receivedAt))
}

function listArrivedMail(mailboxId: string, providerIds: string[]) {
  return db
    .select(ANNOUNCED_FIELDS)
    .from(mailMessage)
    .innerJoin(mailbox, eq(mailbox.id, mailMessage.mailboxId))
    .where(
      and(
        eq(mailMessage.mailboxId, mailboxId),
        inArray(mailMessage.providerMessageId, providerIds),
        eq(mailMessage.isUnread, true),
        gte(mailMessage.receivedAt, new Date(Date.now() - FRESH_MAIL_MS)),
        ne(sql`lower(${mailMessage.senderAddress})`, mailbox.address)
      )
    )
    .orderBy(asc(mailMessage.receivedAt))
}

type ArrivedMail = Awaited<ReturnType<typeof listArrivedMail>>[number]

function shorten(text: string, maxLength: number) {
  const letters = Array.from(text.trim())
  return letters.length > maxLength
    ? `${letters.slice(0, maxLength - 1).join("").trimEnd()}…`
    : letters.join("")
}

function toArrivals(
  mails: ArrivedMail[],
  locale: Locale,
  kind: NoticeKind
): MailArrival[] {
  const t = createNotificationTranslator(locale)

  function senderOf({ senderName, senderAddress }: ArrivedMail) {
    return senderName || senderAddress || t("unknownSender")
  }

  function toArrival(
    { id, workspaceId, provider, address }: ArrivedMail,
    { title, subject, snippet }: Pick<
      MailArrival,
      "title" | "subject" | "snippet"
    >
  ): MailArrival {
    return {
      id,
      workspaceId,
      provider,
      address,
      title: shorten(title, TITLE_MAX_LENGTH),
      subject: shorten(subject, SUBJECT_MAX_LENGTH),
      snippet: shorten(snippet, SNIPPET_MAX_LENGTH),
      url: arrivalUrl(id),
    }
  }

  if (mails.length <= SEPARATE_NOTICES_MAX) {
    return mails.map((mail) =>
      toArrival(mail, {
        title:
          kind === "woken"
            ? t("reminder", { name: senderOf(mail) })
            : senderOf(mail),
        subject: mail.subject || t("noSubject"),
        snippet: mail.snippet,
      })
    )
  }

  const newestFirst = mails.toReversed()
  const senders = [...new Set(newestFirst.map(senderOf))]
  const named = senders.slice(0, SUMMARY_SENDERS_MAX)
  const others = senders.length - named.length
  return [
    toArrival(newestFirst[0], {
      title: t(kind === "woken" ? "wokenMail" : "newMail", {
        count: mails.length,
      }),
      subject: new Intl.ListFormat(locale).format(
        others > 0 ? [...named, t("others", { count: others })] : named
      ),
      snippet: "",
    }),
  ]
}

async function notifySubscriber(
  subscriber: Subscriber,
  arrivals: MailArrival[]
) {
  try {
    const isAlwaysShown = mustAlwaysShow(subscriber.endpoint)
    for (const arrival of arrivals) {
      const outcome = await sendPush(subscriber, { arrival, isAlwaysShown })
      if (outcome === "gone") {
        await forgetEndpoint(subscriber.endpoint)
        return
      }
    }
  } catch (error) {
    console.warn("[notifications] Push was not sent", errorCode(error))
  }
}

export async function notifyNewMail(mailboxId: string, providerIds: string[]) {
  if (providerIds.length === 0 || !getPushPublicKey()) return

  try {
    const subscribers = await listMailboxSubscribers(mailboxId)
    if (subscribers.length === 0) return
    const mails = await listArrivedMail(mailboxId, providerIds)
    if (mails.length === 0) return

    await Promise.all(
      subscribers.map((subscriber) =>
        notifySubscriber(subscriber, toArrivals(mails, subscriber.locale, "arrived"))
      )
    )
  } catch (error) {
    console.error("[notifications] New mail was not announced", errorCode(error))
  }
}

export async function notifyWokenMail({
  userId,
  mailboxId,
  threadIds,
}: WokenThreads) {
  if (!getPushPublicKey()) return
  const subscribers = await listMailboxSubscribers(mailboxId, userId)
  if (subscribers.length === 0) return
  const mails = await listWokenMail(mailboxId, threadIds)
  if (mails.length === 0) return

  await Promise.all(
    subscribers.map((subscriber) =>
      notifySubscriber(
        subscriber,
        toArrivals(mails, subscriber.locale, "woken")
      )
    )
  )
}
