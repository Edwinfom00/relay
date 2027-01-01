"use client"

import { useEffect, useRef, useState, useTransition } from "react"
import { zodResolver } from "@hookform/resolvers/zod"
import { useTranslations } from "next-intl"
import { useRouter } from "next/navigation"
import { useForm, useWatch } from "react-hook-form"
import { toast } from "sonner"
import {
  useRichTextEditor,
  type RichTextValue,
} from "@/hooks/use-rich-text-editor"
import type { LocalMoment } from "@/lib/local-moment"
import { MAIL_SECTION_ROUTES } from "@/lib/mail-sections"
import { quoteMail, replyRecipients, replySubject } from "@/lib/mail-reply"
import type {
  InboxActionResult,
  MailFile,
  ReplyMode,
} from "@/modules/inbox/@types"
import { INBOX_ERROR_MESSAGES } from "@/modules/inbox/constants"
import { REPLY_SIZE_MAX_BYTES } from "@/modules/inbox/constants/reading"
import type { ConversationEntry } from "@/modules/inbox/hooks/use-conversation"
import { useMomentLabel } from "@/modules/inbox/hooks/use-moment-label"
import { useReconnectMailbox } from "@/modules/inbox/hooks/use-reconnect-mailbox"
import { useReplyDraft } from "@/modules/inbox/hooks/use-reply-draft"
import {
  scheduleReplyAction,
  sendReplyAction,
} from "@/modules/inbox/server/actions"
import {
  composeReplySchema,
  writtenReplySchema,
  type ComposeReplyValues,
} from "@/modules/inbox/validators/compose-reply"
import type { SendReplyValues } from "@/modules/inbox/validators/send-reply"

type UseComposeReplyOptions = {
  entry: ConversationEntry
  mode: ReplyMode
  onSent: () => void
}

type SendError = Extract<InboxActionResult, { ok: false }>["message"]

const APPROVAL_ERRORS: SendError[] = [
  INBOX_ERROR_MESSAGES.sendUnapproved,
  INBOX_ERROR_MESSAGES.sendAccessLost,
]

const EMPTY_MARKUP = /<(?!img)[^>]*>/g

type RecipientField = "to" | "cc" | "bcc"

export function useComposeReply({
  entry: { mail, content, files: originalFiles },
  mode,
  onSent,
}: UseComposeReplyOptions) {
  const t = useTranslations("inbox")
  const router = useRouter()
  const { labelOf } = useMomentLabel()
  const isForward = mode === "forward"
  const schema = isForward ? composeReplySchema : writtenReplySchema
  const appliedModeRef = useRef(mode)
  const isSendingRef = useRef(false)
  const isMountedRef = useRef(false)
  const [isPending, startTransition] = useTransition()
  const [formError, setFormError] = useState<SendError | null>(null)
  const { reconnect, isReconnecting } = useReconnectMailbox()
  const [addressedMode, setAddressedMode] = useState(mode)
  const [files, setFiles] = useState<File[]>([])
  const [forwardedFiles, setForwardedFiles] = useState<MailFile[]>(
    isForward ? originalFiles : []
  )
  const [showsCopies, setShowsCopies] = useState(false)
  const [isPreviewing, setIsPreviewing] = useState(false)
  const [isFormatting, setIsFormatting] = useState(true)
  const [isScheduling, setIsScheduling] = useState(false)

  const form = useForm<ComposeReplyValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      ...replyRecipients(mode, mail),
      bcc: [],
      subject: replySubject(mode, mail.subject),
      html: "",
      quotesOriginal: true,
      ...mail.draft,
      text: "",
      isEmpty: !mail.draft?.html.replace(EMPTY_MARKUP, "").trim(),
    },
    mode: "onTouched",
  })
  const values = useWatch({
    control: form.control,
    compute: (current: ComposeReplyValues) => current,
  })

  if (addressedMode !== mode) {
    setAddressedMode(mode)
    setForwardedFiles(isForward ? originalFiles : [])
  }

  useEffect(() => {
    isMountedRef.current = true
    return () => {
      isMountedRef.current = false
    }
  }, [])

  const { setValue } = form
  useEffect(() => {
    if (appliedModeRef.current === mode) return
    appliedModeRef.current = mode
    const { to, cc } = replyRecipients(mode, mail)
    setValue("to", to)
    setValue("cc", cc)
    setValue("subject", replySubject(mode, mail.subject))
  }, [mode, mail, setValue])

  function changeBody({ html, text, isEmpty }: RichTextValue) {
    setValue("html", html, { shouldDirty: true })
    setValue("isEmpty", isEmpty)
    setValue("text", text, { shouldValidate: form.formState.isSubmitted })
  }

  const { editor, insertImages, insertText } = useRichTextEditor({
    id: `reply-${mail.id}`,
    label: t("reply.body"),
    placeholder: t("reply.placeholder"),
    content: values.html,
    onChange: changeBody,
    onImageRefused: () => toast.error(t("reply.imageRefused")),
  })

  const {
    status: draftStatus,
    discard,
    hold,
    release,
    forget,
  } = useReplyDraft({
    messageId: mail.id,
    draft: {
      mode,
      to: values.to,
      cc: values.cc,
      bcc: values.bcc,
      subject: values.subject,
      html: values.html,
      quotesOriginal: values.quotesOriginal,
    },
    isEmpty: values.isEmpty,
    isSaved: !!mail.draft,
  })

  const quoteIntro = t(isForward ? "reply.forwardIntro" : "reply.quoteIntro", {
    date: mail.receivedLabel,
    name: mail.sender.name,
  })
  const quote =
    content && (values.quotesOriginal || isForward)
      ? quoteMail({
          intro: quoteIntro,
          html: content.html,
          text: content.text,
        })
      : ""

  function send(written: ComposeReplyValues, moment?: LocalMoment) {
    setIsScheduling(!!moment)
    const size = [...files, ...forwardedFiles].reduce(
      (total, file) => total + file.size,
      written.html.length
    )
    if (size > REPLY_SIZE_MAX_BYTES) {
      setFormError(INBOX_ERROR_MESSAGES.sendTooLarge)
      return
    }
    if (isSendingRef.current) return
    isSendingRef.current = true
    hold()
    setFormError(null)

    const reply: SendReplyValues = {
      messageId: mail.id,
      mode,
      quoteIntro,
      forwardedPartIds: forwardedFiles.map(({ partId }) => partId),
      values: written,
    }
    const body = new FormData()
    body.set("letter", JSON.stringify(reply))
    files.forEach((file) => body.append("files", file))
    if (moment) body.set("moment", JSON.stringify(moment))

    startTransition(async () => {
      const result = await (
        moment ? scheduleReplyAction(body) : sendReplyAction(body)
      ).catch(() => undefined)
      isSendingRef.current = false
      if (!result?.ok) {
        const message = 
          result?.message ??
          (moment
            ? INBOX_ERROR_MESSAGES.scheduleUncertain
            : INBOX_ERROR_MESSAGES.sendUncertain)
        release()
        setFormError(message)
        if (!isMountedRef.current) toast.error(t(message))
        return
      }
      forget()
      if (moment) {
        toast.success(t("schedule.done", { time: labelOf(moment) }), {
          action: {
            label: t("schedule.view"),
            onClick: () => router.push(MAIL_SECTION_ROUTES.scheduled),
          },
        })
      } else {
        toast.success(t("reply.sent"))
      }
      onSent()
    })
  }

  return {
    isPending,
    isScheduling,
    formError,
    reconnect:
      formError && APPROVAL_ERRORS.includes(formError)
        ? () => reconnect({ messageId: mail.id })
        : undefined,
    isReconnecting,
    form,
    values,
    editor,
    insertImages,
    insertText,
    isReady: schema.safeParse(values).success,
    files,
    forwardedFiles,
    draftStatus,
    discard: async () => {
      if (!(await discard())) toast.error(t("errors.draftNotDiscarded"))
    },
    isPreviewing,
    isFormatting,
    hasCopies: showsCopies || values.cc.length > 0 || values.bcc.length > 0,
    previewHtml: `${values.html}${quote}`,
    isPreviewDesigned: !!quote && !!content?.isDesigned,
    showCopies: () => setShowsCopies(true),
    togglePreview: () => setIsPreviewing(!isPreviewing),
    toggleFormatting: () => setIsFormatting(!isFormatting),
    changeRecipients: (field: RecipientField, addresses: string[]) =>
      setValue(field, addresses, {
        shouldDirty: true,
        shouldValidate: form.formState.isSubmitted,
      }),
    changeQuote: (quotesOriginal: boolean) =>
      setValue("quotesOriginal", quotesOriginal, { shouldDirty: true }),
    addFiles: (added: FileList | null) =>
      setFiles([...files, ...Array.from(added ?? [])]),
    removeFile: (removed: File) =>
      setFiles(files.filter((file) => file !== removed)),
    removeForwardedFile: (removed: MailFile) =>
      setForwardedFiles(forwardedFiles.filter((file) => file !== removed)),
    onSubmit: (event?: React.BaseSyntheticEvent) =>
      form.handleSubmit((written) => send(written))(event),
    schedule: (moment: LocalMoment) =>
      void form.handleSubmit((written) => send(written, moment))(),
  }
}

export type ComposeReplyControls = ReturnType<typeof useComposeReply>
