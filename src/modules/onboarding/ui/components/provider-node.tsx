import { useTranslations } from "next-intl"
import {
  MailProviderIcon,
  type MailProvider,
} from "@/components/shared/mail-provider-icon"
import { cn } from "@/lib/utils"
import {
  NODE_SIZE,
  ORBIT_RADIUS,
} from "@/modules/onboarding/constants/provider-orbit"

type ProviderNodeProps = {
  provider: MailProvider
  slotAngle: number
  wheelAngle: number
  motion?: React.CSSProperties
  isPrimary: boolean
  isSelected: boolean
  isAvailable: boolean
  disabled: boolean
  onSelect: () => void
}

export function ProviderNode({
  provider,
  slotAngle,
  wheelAngle,
  motion,
  isPrimary,
  isSelected,
  isAvailable,
  disabled,
  onSelect,
}: ProviderNodeProps) {
  const t = useTranslations("onboarding.provider")
  const name = useTranslations("common.mailProviders")(provider)

  return (
    <div
      className="absolute"
      style={{
        width: `calc(${NODE_SIZE} * var(--unit))`,
        height: `calc(${NODE_SIZE} * var(--unit))`,
        transform: `translate(-50%, -50%) rotate(${slotAngle}deg) translateY(calc(${-ORBIT_RADIUS} * var(--unit)))`,
      }}
    >
      <div
        className="size-full motion-reduce:transition-none"
        style={{ ...motion, rotate: `${-slotAngle - wheelAngle}deg` }}
      >
        <button
          type="button"
          aria-hidden={!isPrimary}
          tabIndex={isPrimary ? undefined : -1}
          aria-pressed={isSelected}
          aria-label={t("choice", {
            provider: name,
            availability: isAvailable ? t("available") : t("soon"),
          })}
          disabled={disabled}
          onClick={onSelect}
          className={cn(
            "group/node relative flex size-full items-center justify-center rounded-full border bg-background outline-none transition-[scale,border-color,box-shadow] duration-500 ease-[cubic-bezier(0.34,1.5,0.64,1)] focus-visible:ring-3 focus-visible:ring-ring/50 motion-reduce:transition-none",
            isSelected
              ? "scale-125 border-2 border-secondary shadow-xl"
              : "scale-80 hover:scale-95 hover:border-foreground/40"
          )}
        >
          <MailProviderIcon
            provider={provider}
            className={cn(
              "pointer-events-none size-[46%] transition-[filter,opacity] duration-500",
              !isSelected &&
                "opacity-55 grayscale group-hover/node:opacity-100 group-hover/node:grayscale-0"
            )}
          />
          <span
            aria-hidden="true"
            className={cn(
              "absolute bottom-full pb-1.5 text-sm whitespace-nowrap transition-opacity duration-300",
              isSelected
                ? "opacity-0"
                : "text-muted-foreground group-hover/node:text-foreground"
            )}
          >
            {name}
          </span>
        </button>
      </div>
    </div>
  )
}
