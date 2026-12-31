import { SATELLITES } from "@/modules/onboarding/constants/provider-orbit"

export function OrbitSatellites() {
  return SATELLITES.map(({ radius, size, seconds, startSeconds }) => (
    <div
      key={radius}
      aria-hidden="true"
      className="pointer-events-none absolute motion-safe:animate-orbit-drift"
      style={{
        animationDuration: `${seconds}s`,
        animationDelay: `-${startSeconds}s`,
      }}
    >
      <span
        className="absolute -translate-1/2 rounded-full bg-secondary"
        style={{
          top: `calc(${-radius} * var(--unit))`,
          width: `calc(${size} * var(--unit))`,
          height: `calc(${size} * var(--unit))`,
        }}
      />
    </div>
  ))
}
