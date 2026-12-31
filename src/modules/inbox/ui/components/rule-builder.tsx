"use client"

import { PlusIcon, XIcon } from "lucide-react"
import { Controller } from "react-hook-form"
import { useTranslations } from "next-intl"
import { Button } from "@/components/ui/button"
import { FieldError } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { MAIL_RULE_FIELDS, MAIL_RULE_OPERATORS } from "@/lib/mail-rules"
import { RULE_MATCHES, RULES_MAX } from "@/modules/inbox/constants"
import type { FilterThreadsControls } from "@/modules/inbox/hooks/use-filter-threads"
import { FilterChips } from "./filter-chips"
import { RuleSelect } from "./rule-select"

type RuleBuilderProps = Pick<
  FilterThreadsControls,
  "form" | "values" | "rules" | "setValue" | "addRule" | "removeRule"
>

export function RuleBuilder({
  form,
  values,
  rules,
  setValue,
  addRule,
  removeRule,
}: RuleBuilderProps) {
  const t = useTranslations("inbox")
  const { control, register, formState } = form

  return (
    <div className="flex flex-col gap-3">
      {rules.length > 1 && (
        <FilterChips
          label={t("rules.match")}
          chips={RULE_MATCHES.map((match) => ({
            value: match,
            label: t(`rules.matches.${match}`),
          }))}
          selected={values.match}
          onSelect={(match) => setValue("match", match)}
        />
      )}
      {rules.length > 0 && (
        <ul className="flex flex-col gap-2">
          {rules.map(({ id }, index) => {
            const error = formState.errors.rules?.[index]?.value
            return (
              <li
                key={id}
                className="flex flex-col gap-1.5 motion-safe:animate-in motion-safe:duration-200 motion-safe:fade-in motion-safe:slide-in-from-top-1"
              >
                <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)_2.5rem] gap-2 sm:grid-cols-[9rem_10rem_minmax(0,1fr)_2.5rem]">
                  <Controller
                    control={control}
                    name={`rules.${index}.field`}
                    render={({ field }) => (
                      <RuleSelect
                        label={t("rules.field")}
                        options={MAIL_RULE_FIELDS.map((value) => ({
                          value,
                          label: t(`rules.fields.${value}`),
                        }))}
                        selected={field.value}
                        onSelect={field.onChange}
                      />
                    )}
                  />
                  <Controller
                    control={control}
                    name={`rules.${index}.operator`}
                    render={({ field }) => (
                      <RuleSelect
                        label={t("rules.operator")}
                        options={MAIL_RULE_OPERATORS.map((value) => ({
                          value,
                          label: t(`rules.operators.${value}`),
                        }))}
                        selected={field.value}
                        onSelect={field.onChange}
                      />
                    )}
                  />
                  <Input
                    className="h-10 rounded-md max-sm:order-last max-sm:col-span-3"
                    aria-label={t("rules.value")}
                    aria-invalid={!!error}
                    placeholder={t(
                      `rules.examples.${values.rules[index]?.field ?? "from"}`
                    )}
                    autoComplete="off"
                    {...register(`rules.${index}.value`)}
                  />
                  <Button
                    variant="ghost"
                    aria-label={t("rules.remove")}
                    className="size-10 rounded-md text-muted-foreground"
                    onClick={() => removeRule(index)}
                  >
                    <XIcon />
                  </Button>
                </div>
                {error && <FieldError>{t("errors.ruleTooLong")}</FieldError>}
              </li>
            )
          })}
        </ul>
      )}
      {rules.length < RULES_MAX && (
        <div
          role="group"
          aria-label={t("rules.add")}
          className="flex flex-wrap gap-2"
        >
          {MAIL_RULE_FIELDS.map((field) => (
            <Button
              key={field}
              variant="outline"
              className="app-item h-9 rounded-md border-dashed text-muted-foreground"
              onClick={() => addRule(field)}
            >
              <PlusIcon data-icon="inline-start" />
              {t(`rules.fields.${field}`)}
            </Button>
          ))}
        </div>
      )}
    </div>
  )
}
