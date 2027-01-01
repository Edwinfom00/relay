"use client"

import { PlusIcon, XIcon } from "lucide-react"
import { useTranslations } from "next-intl"
import { Controller } from "react-hook-form"
import { ComposerInput } from "@/components/shared/composer-input"
import { ComposerPicker } from "@/components/shared/composer-picker"
import { Button } from "@/components/ui/button"
import { FieldError } from "@/components/ui/field"
import { MAIL_RULE_FIELDS, MAIL_RULE_OPERATORS } from "@/lib/mail-rules"
import { cn } from "@/lib/utils"
import {
  INBOX_ERROR_MESSAGES,
  RULE_MATCHES,
  RULES_MAX,
} from "@/modules/inbox/constants"
import { useInboxMessage } from "@/modules/inbox/hooks/use-inbox-message"
import type { SaveFolderControls } from "@/modules/inbox/hooks/use-save-folder"

type FolderRulesProps = Pick<
  SaveFolderControls,
  | "form"
  | "values"
  | "rules"
  | "addRule"
  | "removeRule"
  | "setMatchesAnyRule"
  | "isPending"
>

export function FolderRules({
  form,
  values,
  rules,
  addRule,
  removeRule,
  setMatchesAnyRule,
  isPending,
}: FolderRulesProps) {
  const t = useTranslations("inbox")
  const translate = useInboxMessage()
  const { control, register } = form
  const { errors, isSubmitted } = form.formState
  const listError =
    isSubmitted && !values.rules.some(({ value }) => value.trim())
      ? INBOX_ERROR_MESSAGES.folderRulesMissing
      : undefined

  return (
    <div
      role="group"
      aria-label={t("folderForm.rulesLabel")}
      className="flex flex-col gap-2"
    >
      <div className="flex min-h-7 flex-wrap items-center justify-between gap-2">
        <p className="app-item">{t("folderForm.rulesLabel")}</p>
        {rules.length > 1 && (
          <ComposerPicker
            label={t("rules.match")}
            placeholder={t("rules.match")}
            options={RULE_MATCHES.map((match) => ({
              value: match,
              label: t(`rules.matches.${match}`),
            }))}
            selected={values.matchesAnyRule ? "any" : "all"}
            disabled={isPending}
            onSelect={(match) => setMatchesAnyRule(match === "any")}
          />
        )}
      </div>
      <ul className="flex flex-col gap-1.5">
        {rules.map(({ id }, index) => {
          const error = errors.rules?.[index]?.value
          return (
            <li
              key={id}
              className="flex flex-col gap-1 motion-safe:animate-in motion-safe:duration-200 motion-safe:fade-in motion-safe:slide-in-from-top-1"
            >
              <div
                className={cn(
                  "flex min-h-11 items-center gap-1.5 rounded-md border px-2 py-1.5 transition-colors focus-within:border-ring max-sm:flex-wrap",
                  (error || listError) && "border-destructive"
                )}
              >
                <Controller
                  control={control}
                  name={`rules.${index}.field`}
                  render={({ field }) => (
                    <ComposerPicker
                      label={t("rules.field")}
                      placeholder={t("rules.field")}
                      options={MAIL_RULE_FIELDS.map((value) => ({
                        value,
                        label: t(`rules.fields.${value}`),
                      }))}
                      selected={field.value}
                      disabled={isPending}
                      onSelect={field.onChange}
                    />
                  )}
                />
                <Controller
                  control={control}
                  name={`rules.${index}.operator`}
                  render={({ field }) => (
                    <ComposerPicker
                      label={t("rules.operator")}
                      placeholder={t("rules.operator")}
                      options={MAIL_RULE_OPERATORS.map((value) => ({
                        value,
                        label: t(`rules.operators.${value}`),
                      }))}
                      selected={field.value}
                      disabled={isPending}
                      onSelect={field.onChange}
                    />
                  )}
                />
                <ComposerInput
                  aria-label={t("rules.value")}
                  aria-invalid={!!error || !!listError}
                  placeholder={t(
                    `rules.examples.${values.rules[index]?.field ?? "from"}`
                  )}
                  spellCheck={false}
                  disabled={isPending}
                  className="min-w-0 flex-1 px-1 max-sm:order-last max-sm:basis-full"
                  {...register(`rules.${index}.value`)}
                />
                {rules.length > 1 && (
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    aria-label={t("rules.remove")}
                    disabled={isPending}
                    className="rounded-md text-muted-foreground max-sm:ml-auto"
                    onClick={() => removeRule(index)}
                  >
                    <XIcon />
                  </Button>
                )}
              </div>
              <FieldError errors={[{ message: translate(error?.message) }]} />
            </li>
          )
        })}
      </ul>
      <FieldError errors={[{ message: translate(listError) }]} />
      {rules.length < RULES_MAX && (
        <Button
          variant="ghost"
          size="sm"
          disabled={isPending}
          className="self-start rounded-md text-muted-foreground"
          onClick={addRule}
        >
          <PlusIcon data-icon="inline-start" />
          {t("rules.add")}
        </Button>
      )}
    </div>
  )
}
