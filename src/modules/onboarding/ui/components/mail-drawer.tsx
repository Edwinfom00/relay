import { useTranslations } from "next-intl"
import type { MailProvider } from "@/components/shared/mail-provider-icon"
import {
  OLDER_ROWS,
  RECENT_ROWS,
} from "@/modules/onboarding/constants/mail-drawer"
import { DrawerDivider } from "@/modules/onboarding/ui/components/drawer-divider"
import { DrawerFront } from "@/modules/onboarding/ui/components/drawer-front"
import { DrawerRows } from "@/modules/onboarding/ui/components/drawer-rows"

type MailDrawerProps = {
  name: string
  address: string
  provider: MailProvider
  startLabel: string
  importsOlderMail: boolean
  isPending: boolean
}

export function MailDrawer({
  name,
  address,
  provider,
  startLabel,
  importsOlderMail,
  isPending,
}: MailDrawerProps) {
  const t = useTranslations("onboarding.import.drawer")

  return (
    <div className="flex h-[clamp(18rem,42svh,30rem)] shrink-0 flex-col overflow-hidden">
      <div aria-hidden="true" className="flex min-h-0 flex-1 items-end">
        <DrawerRows
          rows={OLDER_ROWS}
          provider={provider}
          isSunk={!importsOlderMail}
          isRiffling={isPending}
          className="flex-2 overflow-x-clip"
        />
        <DrawerDivider label={startLabel} />
        <DrawerRows
          rows={RECENT_ROWS}
          provider={provider}
          isRiffling={isPending}
          className="flex-5"
        />
        <DrawerDivider label={t("today")} isFilled />
      </div>
      <DrawerFront
        name={name}
        address={address}
        provider={provider}
        importsOlderMail={importsOlderMail}
      />
    </div>
  )
}
