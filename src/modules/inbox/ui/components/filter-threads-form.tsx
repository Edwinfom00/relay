"use client"

import { useTranslations } from "next-intl"
import { MailProviderIcon } from "@/components/shared/mail-provider-icon"
import { Button } from "@/components/ui/button"
import { DialogClose, DialogFooter } from "@/components/ui/dialog"
import { FieldError } from "@/components/ui/field"
import type { InboxMailbox } from "@/modules/inbox/@types"
import { THREAD_PERIODS } from "@/modules/inbox/constants"
import type { FilterThreadsControls } from "@/modules/inbox/hooks/use-filter-threads"
import { DateRangePicker } from "./date-range-picker"
import { FilterChips } from "./filter-chips"
import { FilterSection } from "./filter-section"
import { MarkTiles } from "./mark-tiles"
import { RuleBuilder } from "./rule-builder"

type FilterThreadsFormProps = FilterThreadsControls & {
  mailboxes: InboxMailbox[]
}

const EVERY_MAILBOX = "every"

export function FilterThreadsForm({
  form,
  values,
  rules,
  count,
  setValue,
  setDays,
  toggleMark,
  addRule,
  removeRule,
  clear,
  onSubmit,
  preview,
  mailboxes,
}: FilterThreadsFormProps) {
  const t = useTranslations("inbox")
  const hasDateError = !!form.formState.errors.firstDay

  return (
    <form noValidate onSubmit={onSubmit} className="flex min-h-0 flex-col">
      <div className="flex min-h-0 flex-1 flex-col divide-y overflow-y-auto border-t">
        <FilterSection title={t("filters.marks")}>
          <MarkTiles selected={values.marks} onToggle={toggleMark} />
        </FilterSection>
        <FilterSection title={t("filters.period")}>
          <FilterChips
            label={t("filters.period")}
            chips={THREAD_PERIODS.map((period) => ({
              value: period,
              label: t(`periods.${period}`),
            }))}
            selected={values.period}
            onSelect={(period) => setValue("period", period)}
          />
          {values.period === "custom" && (
            <DateRangePicker
              firstDay={values.firstDay}
              lastDay={values.lastDay}
              isInvalid={hasDateError}
              onChange={setDays}
            />
          )}
          {values.period === "custom" && hasDateError && (
            <FieldError>{t("errors.datesMissing")}</FieldError>
          )}
        </FilterSection>
        {mailboxes.length > 1 && (
          <FilterSection title={t("filters.mailbox")}>
            <FilterChips
              label={t("filters.mailbox")}
              chips={[
                { value: EVERY_MAILBOX, label: t("filters.everyMailbox") },
                ...mailboxes.map(({ id, name, address, provider }) => ({
                  value: id,
                  label: name || address,
                  icon: <MailProviderIcon provider={provider} />,
                })),
              ]}
              selected={values.mailbox || EVERY_MAILBOX}
              onSelect={(mailbox) =>
                setValue("mailbox", mailbox === EVERY_MAILBOX ? "" : mailbox)
              }
            />
          </FilterSection>
        )}
        <FilterSection title={t("rules.title")} hint={t("rules.hint")}>
          <RuleBuilder
            form={form}
            values={values}
            rules={rules}
            setValue={setValue}
            addRule={addRule}
            removeRule={removeRule}
          />
        </FilterSection>
      </div>
      <DialogFooter className="mx-0 mb-0 shrink-0 rounded-b-md px-6">
        <Button
          variant="ghost"
          disabled={count === 0 && rules.length === 0}
          className="rounded-md text-muted-foreground sm:mr-auto sm:-ml-2.5"
          onClick={clear}
        >
          {t("filters.clear")}
        </Button>
        <DialogClose
          render={<Button variant="outline" className="rounded-md" />}
        >
          {t("filters.cancel")}
        </DialogClose>
        <Button
          type="submit"
          className="rounded-md"
          onPointerEnter={preview}
          onFocus={preview}
        >
          {t("filters.apply")}
          {count > 0 && (
            <span
              key={count}
              className="app-meta flex h-5 min-w-5 items-center justify-center rounded-sm bg-secondary px-1 text-secondary-foreground tabular-nums motion-safe:animate-in motion-safe:duration-200 motion-safe:zoom-in-75"
            >
              {count}
            </span>
          )}
        </Button>
      </DialogFooter>
    </form>
  )
}
