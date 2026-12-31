import { useTranslations } from "next-intl"
import { Logo } from "@/components/shared/logo"
import {
  MailProviderIcon,
  type MailProvider,
} from "@/components/shared/mail-provider-icon"
import { cn } from "@/lib/utils"
import {
  COMING_ITEMS,
  COUPLING_CHECKING_GAP,
  COUPLING_FULL_PASSWORD_LENGTH,
  COUPLING_TYPED_TRAVEL,
  STAYING_ITEMS,
} from "@/modules/onboarding/constants/access-coupling"
import { ACCESS_METHODS } from "@/modules/onboarding/constants/mail-access"
import { CouplingHalf } from "@/modules/onboarding/ui/components/coupling-half"
import { CrossingLetters } from "@/modules/onboarding/ui/components/crossing-letters"

export type CouplingState = "apart" | "checking" | "refused" | "joined"

type AccessCouplingProps = {
  provider: MailProvider
  state: CouplingState
  typedLength?: number
}

function gapShare(state: CouplingState, typedLength: number) {
  if (state === "joined") return 0
  if (state === "checking") return COUPLING_CHECKING_GAP
  if (state === "refused") return 1
  const typedShare = Math.min(typedLength / COUPLING_FULL_PASSWORD_LENGTH, 1)
  return 1 - typedShare * COUPLING_TYPED_TRAVEL
}

export function AccessCoupling({
  provider,
  state,
  typedLength = 0,
}: AccessCouplingProps) {
  const t = useTranslations("onboarding.permission")
  const method = ACCESS_METHODS[provider]
  const isJoined = state === "joined"

  return (
    <div
      className={cn(
        "relative shrink-0 overflow-hidden transition-[--gap] duration-700 ease-[cubic-bezier(0.34,1.3,0.64,1)] motion-reduce:transition-none max-sm:pt-(--reach) [--reach:1.25rem] [--tooth:1.75rem] sm:[--reach:clamp(1.5rem,4vw,4rem)] sm:[--tooth:clamp(2rem,4vw,3.5rem)]",
        state === "refused" && "motion-safe:animate-mascot-shake",
        isJoined && "motion-safe:animate-coupling-join"
      )}
      style={
        {
          "--gap": `calc(var(--reach) * ${gapShare(state, typedLength)})`,
        } as React.CSSProperties
      }
    >
      <div
        className={cn(
          "relative flex flex-col max-sm:pb-(--reach) sm:min-h-[clamp(17rem,40svh,30rem)] sm:flex-row",
          !isJoined && "motion-safe:animate-coupling-drift"
        )}
        style={
          state === "checking"
            ? { animationDuration: "0.9s", animationDelay: "0s" }
            : undefined
        }
      >
        <CouplingHalf
          side="provider"
          icon={<MailProviderIcon provider={provider} className="size-7" />}
          title={t(`stays.${provider}`)}
          items={STAYING_ITEMS[method].map((item) => ({
            key: item,
            text: t(`staying.${item}`),
          }))}
        />
        <CouplingHalf
          side="relay"
          icon={<Logo variant="mark" size={28} aria-hidden="true" />}
          title={t("comes")}
          status={t(`coupling.${state}`)}
          items={COMING_ITEMS[method].map((item) => ({
            key: item,
            text: t(`coming.${item}`),
          }))}
        />
        {isJoined && <CrossingLetters />}
      </div>
    </div>
  )
}
