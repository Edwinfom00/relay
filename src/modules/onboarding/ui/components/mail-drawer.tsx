import { useTranslations } from "next-intl"
import type { MailProvider } from "@/components/shared/mail-provider-icon"
import {
  OLDER_LETTERS,
  RECENT_LETTERS,
} from "@/modules/onboarding/constants/mail-drawer"
import { DrawerDivider } from "@/modules/onboarding/ui/components/drawer-divider"
import { DrawerFront } from "@/modules/onboarding/ui/components/drawer-front"
import { DrawerLetter } from "@/modules/onboarding/ui/components/drawer-letter"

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
      <div
        aria-hidden="true"
        className="flex min-h-0 flex-1 items-end"
      >
        <div className="flex h-full min-w-0 flex-2 overflow-x-clip">
          {OLDER_LETTERS.map((letter) => (
            <DrawerLetter
              {...letter}
              key={letter.key}
              position={letter.key}
              isComplete={false}
              isSunk={!importsOlderMail}
              isRiffling={isPending}
            />
          ))}
        </div>
        <DrawerDivider label={startLabel} />
        <div className="flex h-full min-w-0 flex-5">
          {RECENT_LETTERS.map((letter) => (
            <DrawerLetter
              {...letter}
              key={letter.key}
              position={letter.key}
              isComplete
              isRiffling={isPending}
            />
          ))}
        </div>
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
