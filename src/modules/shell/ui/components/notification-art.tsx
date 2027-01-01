import { BellIcon } from "lucide-react"

const WAVES = [-12, -4, 4, 12]

export function NotificationArt() {
  return (
    <div
      aria-hidden="true"
      className="flex h-36 items-end justify-center overflow-hidden border-b bg-muted"
    >
      <div className="relative h-28 w-56 -rotate-2 translate-y-3 rounded-t-md border border-b-0 bg-background shadow-md">
        <span className="absolute top-4 left-4 h-1.5 w-14 rounded-full bg-foreground/80" />
        <span className="absolute top-8 left-4 h-1.5 w-9 rounded-full bg-foreground/20" />
        <span className="absolute bottom-7 left-20 h-1.5 w-24 rounded-full bg-foreground/20" />
        <span className="absolute bottom-4 left-20 h-1.5 w-16 rounded-full bg-foreground/20" />
        <span className="absolute top-3 right-3 rotate-3">
          <span className="stamp-edge flex size-14 items-center justify-center bg-secondary text-secondary-foreground motion-safe:animate-stamp-press motion-safe:[animation-delay:1.5s]">
            <BellIcon className="size-6" />
          </span>
        </span>
        <svg
          viewBox="-72 -30 102 60"
          className="absolute top-2.5 right-11 h-15 w-25.5 -rotate-6 fill-none stroke-foreground/70 motion-safe:animate-postmark-stamp motion-safe:[animation-delay:1.9s]"
          strokeWidth="1.5"
        >
          {WAVES.map((y) => (
            <path
              key={y}
              d={`M-70 ${y}q6 -5 12 0t12 0t12 0`}
              strokeLinecap="round"
            />
          ))}
          <circle r="27" />
          <circle r="22" strokeWidth="1" />
        </svg>
      </div>
    </div>
  )
}
