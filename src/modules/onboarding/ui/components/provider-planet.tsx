import { useTranslations } from "next-intl"
import type { MailProvider } from "@/components/shared/mail-provider-icon"
import { AVAILABLE_MAIL_PROVIDERS } from "@/modules/onboarding/constants/mail-providers"
import { PLANET_RADIUS } from "@/modules/onboarding/constants/provider-orbit"
import { OrbitRing } from "@/modules/onboarding/ui/components/orbit-ring"

type ProviderPlanetProps = {
  provider: MailProvider | null
  isSearching: boolean
}

export function ProviderPlanet({ provider, isSearching }: ProviderPlanetProps) {
  const t = useTranslations("onboarding.provider")
  const providerName = useTranslations("common.mailProviders")
  const isAvailable = !!provider && AVAILABLE_MAIL_PROVIDERS.includes(provider)
  const title = provider
    ? providerName(provider)
    : t(isSearching ? "planet.searching" : "planet.idle")

  return (
    <div aria-hidden="true" className="pointer-events-none">
      {provider && (
        <OrbitRing
          key={`ripple-${provider}`}
          radius={PLANET_RADIUS}
          className="border-2 border-secondary opacity-0 motion-safe:animate-landing-ripple"
        />
      )}
      <OrbitRing
        radius={PLANET_RADIUS}
        className="border-transparent bg-showcase"
      />
      <OrbitRing
        radius={PLANET_RADIUS - 14}
        className="border-dashed border-white/30 motion-safe:animate-orbit-drift"
      />
      <div
        className="absolute w-[90vw] max-w-3xl -translate-x-1/2"
        style={{ top: `calc(${32 - PLANET_RADIUS} * var(--unit))` }}
      >
        <div
          key={title}
          className="flex flex-col items-center gap-1.5 text-center text-white motion-safe:animate-in motion-safe:duration-500 motion-safe:fill-mode-both motion-safe:fade-in motion-safe:slide-in-from-bottom-8"
        >
          <span className="font-heading text-[calc(74*var(--unit))] leading-none tracking-[-0.045em]">
            {title}
          </span>
          {provider && (
            <span className="text-[max(0.875rem,calc(20*var(--unit)))] text-white/80">
              {t(isAvailable ? "planet.ready" : "planet.soon")}
            </span>
          )}
        </div>
      </div>
    </div>
  )
}
