import { useTranslations } from "next-intl"
import type { OAuthMailProvider } from "@/modules/onboarding/constants/mail-access"
import type { useRequestAccess } from "@/modules/onboarding/hooks/use-request-access"
import { AccessActions } from "@/modules/onboarding/ui/components/access-actions"
import { SentenceAddress } from "@/modules/onboarding/ui/components/sentence-address"
import { SentenceLine } from "@/modules/onboarding/ui/components/sentence-line"

type RequestAccessFormProps = Pick<
  ReturnType<typeof useRequestAccess>,
  "onSubmit" | "isPending"
> & {
  address: string
  provider: OAuthMailProvider
  note?: string
  message?: string
}

export function RequestAccessForm({
  address,
  provider,
  note,
  message,
  onSubmit,
  isPending,
}: RequestAccessFormProps) {
  const t = useTranslations("onboarding.permission")

  return (
    <form
      noValidate
      method="post"
      onSubmit={onSubmit}
      className="flex w-full flex-col items-center gap-8"
    >
      <SentenceLine
        before={t("sentenceBefore")}
        after={t("sentenceAfter")}
        delayMs={100}
      >
        <SentenceAddress address={address} />
      </SentenceLine>
      {note && (
        <p className="site-body max-w-xl text-center text-pretty text-muted-foreground">
          {note}
        </p>
      )}
      <AccessActions
        message={message}
        isPending={isPending}
        label={t(`approve.${provider}`)}
        pendingLabel={t("leaving")}
      />
    </form>
  )
}
