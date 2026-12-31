import {
  LOGO_MARK_PATH,
  LOGO_WORDMARK_PATH,
} from "@/components/shared/logo-paths"
import { cn } from "@/lib/utils"

type RelayEnvelopeProps = {
  address: string
  addressPlaceholder: string
  isSealed: boolean
  seal: React.ReactNode
  children: React.ReactNode
}

const FLAP_PATH = "M40 212H520L290 366Q280 372 270 366Z"

const POCKET_PATH =
  "M40 212L270 356Q280 362 290 356L520 212V502Q520 510 512 510H48Q40 510 40 502Z"

const LOGO_TRANSFORM = "translate(223 450) scale(1.2)"

export function RelayEnvelope({
  address,
  addressPlaceholder,
  isSealed,
  seal,
  children,
}: RelayEnvelopeProps) {
  return (
    <div
      aria-hidden="true"
      className="flex min-h-0 flex-1 items-center justify-center px-10 xl:px-14"
    >
      <svg
        viewBox="20 0 520 520"
        className={cn(
          "h-full max-h-140 w-full overflow-visible transition-[translate] duration-700 ease-in-out motion-safe:animate-envelope-arrive motion-reduce:transition-none",
          isSealed && "-translate-y-[18%] delay-1000"
        )}
      >
        <path
          d={FLAP_PATH}
          className={cn(
            "origin-[280px_212px] fill-mascot-shade transition-[scale] duration-300 motion-reduce:transition-none",
            isSealed ? "scale-y-0 delay-500" : "-scale-y-100"
          )}
        />
        <rect
          x="40"
          y="211"
          width="480"
          height="298"
          rx="8"
          className="fill-mascot-shade"
        />
        {children}
        <path d={POCKET_PATH} className="fill-mascot" />
        <path
          d={FLAP_PATH}
          className={cn(
            "origin-[280px_212px] fill-mascot-shade transition-[scale] duration-300 motion-reduce:transition-none",
            isSealed ? "scale-y-100 delay-800" : "scale-y-0"
          )}
        />
        <g
          className={cn(
            "origin-[280px_358px] transition-[scale] duration-300 ease-[cubic-bezier(0.34,1.4,0.64,1)] motion-reduce:transition-none",
            isSealed ? "scale-100 delay-1000" : "scale-0"
          )}
        >
          <circle cx="280" cy="358" r="32" className="fill-mascot-paper" />
          {seal}
        </g>
        <g transform={LOGO_TRANSFORM} className="fill-white">
          <path d={LOGO_MARK_PATH} />
          <path d={LOGO_WORDMARK_PATH} />
        </g>
        <foreignObject x="80" y="402" width="400" height="38">
          <p
            className={cn(
              "truncate text-center text-xl font-medium tracking-tight",
              address ? "text-white" : "text-white/80"
            )}
          >
            {address || addressPlaceholder}
          </p>
        </foreignObject>
      </svg>
    </div>
  )
}
