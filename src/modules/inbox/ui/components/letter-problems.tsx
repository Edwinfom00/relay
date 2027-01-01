"use client"

import { useTranslations } from "next-intl"
import type { FieldErrors } from "react-hook-form"
import { FormMessage } from "@/components/shared/form-message"
import { Button } from "@/components/ui/button"
import { FieldError } from "@/components/ui/field"
import type { InboxActionResult } from "@/modules/inbox/@types"
import type { LetterValues } from "@/modules/inbox/validators/compose-reply"
import { ReplyStrip } from "./reply-strip"

type LetterProblemsProps = {
  errors: FieldErrors<LetterValues>
  formError: Extract<InboxActionResult, { ok: false }>["message"] | null
  reconnect?: () => void
  isReconnecting: boolean
}

export function LetterProblems({
  errors,
  formError,
  reconnect,
  isReconnecting,
}: LetterProblemsProps) {
  const t = useTranslations("inbox")
  const messages = [
    errors.to,
    ...(Array.isArray(errors.to) ? errors.to : []),
    ...(Array.isArray(errors.cc) ? errors.cc : []),
    ...(Array.isArray(errors.bcc) ? errors.bcc : []),
    errors.to?.root,
    errors.cc,
    errors.bcc,
    errors.subject,
    errors.text,
  ].flatMap((error) => (error?.message ? [error.message] : []))

  return (
    <>
      {messages.length > 0 && (
        <ReplyStrip>
          <FieldError
            errors={messages.map((message) => ({
              message: t(message as "errors.replyEmpty"),
            }))}
          />
        </ReplyStrip>
      )}
      {formError && (
        <ReplyStrip className="flex flex-col items-start gap-2">
          <FormMessage message={t(formError)} />
          {reconnect && (
            <Button
              variant="outline"
              size="sm"
              disabled={isReconnecting}
              className="rounded-md"
              onClick={reconnect}
            >
              {t("reading.approve")}
            </Button>
          )}
        </ReplyStrip>
      )}
    </>
  )
}
