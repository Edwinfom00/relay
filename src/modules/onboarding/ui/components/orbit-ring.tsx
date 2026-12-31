import { cn } from "@/lib/utils"

type OrbitRingProps = {
  radius: number
  className?: string
}

export function OrbitRing({ radius, className }: OrbitRingProps) {
  return (
    <div
      aria-hidden="true"
      className="absolute -translate-1/2"
      style={{
        width: `calc(${radius * 2} * var(--unit))`,
        height: `calc(${radius * 2} * var(--unit))`,
      }}
    >
      <div className={cn("size-full rounded-full border", className)} />
    </div>
  )
}
