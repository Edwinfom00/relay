"use client"

import { useEffect, useRef, useState } from "react"
import { zodResolver } from "@hookform/resolvers/zod"
import { useTranslations } from "next-intl"
import { useForm, useWatch } from "react-hook-form"
import { toast } from "sonner"
import {
  useRichTextEditor,
  type RichTextValue,
} from "@/hooks/use-rich-text-editor"
import { quoteMail, replyRecipients, replySubject } from "@/lib/mail-reply"
import type { MailFile, ReplyMode } from "@/modules/inbox/@types"
import type { ConversationEntry } from "@/modules/inbox/hooks/use-conversation"
import { useReplyDraft } from "@/modules/inbox/hooks/use-reply-draft"
import {
  composeReplySchema,
  writtenReplySchema,
  type ComposeReplyValues,
} from "@/modules/inbox/validators/compose-reply"

type UseComposeReplyOptions = {
  entry: ConversationEntry
  mode: ReplyMode
}

const EMPTY_MARKUP = /<(?!img)[^>]*>/g

type RecipientField = "to" | "cc" | "bcc"

export function useComposeReply({
  entry: { mail, content, files: originalFiles },
  mode,
}: UseComposeReplyOptions) {
  const t = useTranslations("inbox")
  const isForward = mode === "forward"
  const schema = isForward ? composeReplySchema : writtenReplySchema
  const appliedModeRef = useRef(mode)
  const [addressedMode, setAddressedMode] = useState(mode)
  const [files, setFiles] = useState<File[]>([])
  const [forwardedFiles, setForwardedFiles] = useState<MailFile[]>(
    isForward ? originalFiles : []
  )
  const [showsCopies, setShowsCopies] = useState(false)
  const [isPreviewing, setIsPreviewing] = useState(false)
  const [isFormatting, setIsFormatting] = useState(true)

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

  const { status: draftStatus, discard } = useReplyDraft({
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

  const quote =
    content && (values.quotesOriginal || isForward)
      ? quoteMail({
          intro: t(isForward ? "reply.forwardIntro" : "reply.quoteIntro", {
            date: mail.receivedLabel,
            name: mail.sender.name,
          }),
          html: content.html,
          text: content.text,
        })
      : ""

  return {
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
    onSubmit: form.handleSubmit(() =>
      toast.info(t("reply.notReady"), {
        id: "reply",
        description: t("reply.notReadyDescription"),
      })
    ),
  }
}

export type ComposeReplyControls = ReturnType<typeof useComposeReply>
