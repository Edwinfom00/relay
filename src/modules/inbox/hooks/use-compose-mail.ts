"use client"

import { useCallback, useRef, useState, useTransition } from "react"
import { zodResolver } from "@hookform/resolvers/zod"
import { useTranslations } from "next-intl"
import { usePathname, useRouter } from "next/navigation"
import { useForm, useWatch } from "react-hook-form"
import { toast } from "sonner"
import { isMailActive, type OpenedMail } from "@/hooks/use-mail-composer"
import {
  useRichTextEditor,
  type RichTextValue,
} from "@/hooks/use-rich-text-editor"
import type { LocalMoment } from "@/lib/local-moment"
import { MAIL_SECTION_ROUTES, readMailRoute } from "@/lib/mail-sections"
import type {
  InboxActionResult,
  InboxMailbox,
  MailDraft,
} from "@/modules/inbox/@types"
import { INBOX_ERROR_MESSAGES } from "@/modules/inbox/constants"
import { REPLY_SIZE_MAX_BYTES } from "@/modules/inbox/constants/reading"
import { useMomentLabel } from "@/modules/inbox/hooks/use-moment-label"
import { useReconnectMailbox } from "@/modules/inbox/hooks/use-reconnect-mailbox"
import { useSavedDraft } from "@/modules/inbox/hooks/use-saved-draft"
import {
  discardMailDraftAction,
  saveMailDraftAction,
  scheduleMailAction,
  sendMailAction,
} from "@/modules/inbox/server/actions"
import {
  composeMailSchema,
  type ComposeMailValues,
  type SendMailValues,
} from "@/modules/inbox/validators/compose-mail"
import { saveMailDraftSchema } from "@/modules/inbox/validators/mail-draft"

type UseComposeMailOptions = {
  mail: OpenedMail
  mailboxes: InboxMailbox[]
  onSent: () => void
}

type SendError = Extract<InboxActionResult, { ok: false }>["message"]

type RecipientField = "to" | "cc" | "bcc"

const APPROVAL_ERRORS: SendError[] = [
  INBOX_ERROR_MESSAGES.sendUnapproved,
  INBOX_ERROR_MESSAGES.sendAccessLost,
]

const EMPTY_MARKUP = /<(?!img)[^>]*>/g

export function useComposeMail({
  mail: { id, to, draft },
  mailboxes,
  onSent,
}: UseComposeMailOptions) {
  const t = useTranslations("inbox")
  const router = useRouter()
  const pathname = usePathname()
  const { labelOf } = useMomentLabel()
  const isSendingRef = useRef(false)
  const [isPending, startTransition] = useTransition()
  const [formError, setFormError] = useState<SendError | null>(null)
  const { reconnect, isReconnecting } = useReconnectMailbox()
  const [files, setFiles] = useState<File[]>([])
  const [showsCopies, setShowsCopies] = useState(false)
  const [isPreviewing, setIsPreviewing] = useState(false)
  const [isFormatting, setIsFormatting] = useState(true)
  const [asksSubject, setAsksSubject] = useState(false)
  const [chosenMoment, setChosenMoment] = useState<LocalMoment>()

  const form = useForm<ComposeMailValues>({
    resolver: zodResolver(composeMailSchema),
    defaultValues: {
      mailboxId:
        mailboxes.find((mailbox) => mailbox.id === draft?.mailboxId)?.id ??
        mailboxes.find(({ id }) => id === readMailRoute(pathname).mailboxId)
          ?.id ??
        mailboxes[0]?.id ??
        "",
      to: draft?.to ?? to ?? [],
      cc: draft?.cc ?? [],
      bcc: draft?.bcc ?? [],
      subject: draft?.subject ?? "",
      html: draft?.html ?? "",
      text: "",
      isEmpty: !draft?.html.replace(EMPTY_MARKUP, "").trim(),
      hasFiles: false,
    },
    mode: "onTouched",
  })
  const values = useWatch({
    control: form.control,
    compute: (current: ComposeMailValues) => current,
  })
  const { setValue } = form

  function changeBody({ html, text, isEmpty }: RichTextValue) {
    setValue("html", html, { shouldDirty: true })
    setValue("isEmpty", isEmpty)
    setValue("text", text, { shouldValidate: form.formState.isSubmitted })
  }

  const { editor, insertImages, insertText } = useRichTextEditor({
    id: `mail-${id}`,
    label: t("reply.body"),
    placeholder: t("reply.placeholder"),
    content: values.html,
    onChange: changeBody,
    onImageRefused: () => toast.error(t("reply.imageRefused")),
  })

  const canSave = useCallback(
    (kept: MailDraft) => saveMailDraftSchema.safeParse({ ...kept, id }).success,
    [id]
  )
  const saveDraft = useCallback(
    (kept: MailDraft) => saveMailDraftAction({ ...kept, id }),
    [id]
  )
  const discardDraft = useCallback(() => discardMailDraftAction({ id }), [id])
  const isBlank =
    values.isEmpty &&
    !values.subject.trim() &&
    values.to.length + values.cc.length + values.bcc.length === 0

  const {
    status: draftStatus,
    save,
    discard,
    hold,
    release,
    forget,
  } = useSavedDraft<MailDraft>({
    draft: {
      mailboxId: values.mailboxId,
      to: values.to,
      cc: values.cc,
      bcc: values.bcc,
      subject: values.subject,
      html: values.html,
    },
    isEmpty: isBlank,
    isStored: !!draft,
    canSave,
    saveDraft,
    discardDraft,
  })

  function changeFiles(next: File[]) {
    setFiles(next)
    setValue("hasFiles", next.length > 0, {
      shouldValidate: form.formState.isSubmitted,
    })
  }

  function send(
    written: ComposeMailValues,
    acceptsNoSubject: boolean,
    moment?: LocalMoment
  ) {
    setChosenMoment(moment)
    if (!written.subject && !acceptsNoSubject) {
      setAsksSubject(true)
      form.setFocus("subject")
      return
    }
    const size = files.reduce(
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
    setAsksSubject(false)
    setFormError(null)

    const letter: SendMailValues = { draftId: id, values: written }
    const body = new FormData()
    body.set("letter", JSON.stringify(letter))
    files.forEach((file) => body.append("files", file))
    if (moment) body.set("moment", JSON.stringify(moment))

    startTransition(async () => {
      const result = await (
        moment ? scheduleMailAction(body) : sendMailAction(body)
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
        if (!isMailActive(id)) toast.error(t(message))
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

  function submit(acceptsNoSubject: boolean, moment?: LocalMoment) {
    return form.handleSubmit((written) =>
      send(written, acceptsNoSubject, moment)
    )
  }

  return {
    isPending,
    isScheduling: isPending && !!chosenMoment,
    formError,
    reconnect:
      formError && APPROVAL_ERRORS.includes(formError)
        ? () => reconnect({ mailboxId: values.mailboxId })
        : undefined,
    isReconnecting,
    form,
    values,
    editor,
    insertImages,
    insertText,
    isReady: composeMailSchema.safeParse(values).success,
    isBlank: isBlank && files.length === 0,
    asksSubject: asksSubject && !values.subject.trim(),
    files,
    draftStatus,
    discard: async () => {
      if (!(await discard())) toast.error(t("errors.draftNotDiscarded"))
    },
    keepDraft: async () => {
      await save()
      router.refresh()
    },
    isPreviewing,
    isFormatting,
    hasCopies: showsCopies || values.cc.length > 0 || values.bcc.length > 0,
    showCopies: () => setShowsCopies(true),
    togglePreview: () => setIsPreviewing(!isPreviewing),
    toggleFormatting: () => setIsFormatting(!isFormatting),
    changeMailbox: (mailboxId: string) =>
      setValue("mailboxId", mailboxId, { shouldDirty: true }),
    changeRecipients: (field: RecipientField, addresses: string[]) =>
      setValue(field, addresses, {
        shouldDirty: true,
        shouldValidate: form.formState.isSubmitted,
      }),
    addFiles: (added: FileList | null) =>
      changeFiles([...files, ...Array.from(added ?? [])]),
    removeFile: (removed: File) =>
      changeFiles(files.filter((file) => file !== removed)),
    onSubmit: (event?: React.BaseSyntheticEvent) => submit(false)(event),
    schedule: (moment: LocalMoment) => void submit(false, moment)(),
    sendWithoutSubject: () => submit(true, chosenMoment)(),
  }
}

export type ComposeMailControls = ReturnType<typeof useComposeMail>
