import { PLANET_RADIUS } from "@/modules/onboarding/constants/provider-orbit"
import { OrbitRing } from "@/modules/onboarding/ui/components/orbit-ring"

type ProviderPlanetProps = {
  title: string
  caption?: string
}

export function ProviderPlanet({ title, caption }: ProviderPlanetProps) {
  return (
    <div aria-hidden="true" className="pointer-events-none">
      {caption && (
        <OrbitRing
          key={`ripple-${title}`}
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
          {caption && (
            <span className="text-[max(0.875rem,calc(20*var(--unit)))] text-white/80">
              {caption}
            </span>
          )}
        </div>
      </div>
    </div>
  )
}
