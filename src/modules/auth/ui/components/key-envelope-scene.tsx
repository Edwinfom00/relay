"use client"

import { useTranslations } from "next-intl"
import {
  LOGO_MARK_PATH,
  LOGO_WORDMARK_PATH,
} from "@/components/shared/logo-paths"
import { cn } from "@/lib/utils"
import { useAuthScene } from "@/modules/auth/hooks/use-auth-scene"

const FLAP_PATH = "M40 212H520L290 366Q280 372 270 366Z"

const POCKET_PATH =
  "M40 212L270 356Q280 362 290 356L520 212V502Q520 510 512 510H48Q40 510 40 502Z"

const KEY_PATH =
  "M268 136.6A52 52 0 1 1 292 136.6V190H310V206H292V218H304V234H292V246L280 260L268 246ZM280 58A28 28 0 1 0 280 114A28 28 0 1 0 280 58Z"

const LOGO_TRANSFORM = "translate(223 450) scale(1.2)"

const KEYHOLE_PATH =
  "M280 343A9 9 0 0 1 284.5 359.8L288 374H272L275.5 359.8A9 9 0 0 1 280 343Z"

export function KeyEnvelopeScene() {
  const t = useTranslations("auth.forgotPasswordShowcase")
  const { address, isComplete } = useAuthScene()

  return (
    <div
      aria-hidden="true"
      className="flex min-h-0 flex-1 items-center justify-center px-10 xl:px-14"
    >
      <svg
        viewBox="20 0 520 520"
        className={cn(
          "h-full max-h-140 w-full overflow-visible transition-[translate] duration-700 ease-in-out motion-safe:animate-envelope-arrive motion-reduce:transition-none",
          isComplete && "-translate-y-[18%] delay-1000"
        )}
      >
        <path
          d={FLAP_PATH}
          className={cn(
            "origin-[280px_212px] fill-mascot-shade transition-[scale] duration-300 motion-reduce:transition-none",
            isComplete ? "scale-y-0 delay-500" : "-scale-y-100"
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
        <g
          className={cn(
            "transition-[translate] duration-600 ease-[cubic-bezier(0.5,0,0.3,1)] motion-reduce:transition-none",
            isComplete ? "translate-y-[186px]" : "translate-y-0"
          )}
        >
          <g className={cn(!isComplete && "motion-safe:animate-envelope-float")}>
            <path
              d={KEY_PATH}
              className="fill-mascot-paper"
            />
          </g>
        </g>
        <path
          d={POCKET_PATH}
          className="fill-mascot"
        />
        <path
          d={FLAP_PATH}
          className={cn(
            "origin-[280px_212px] fill-mascot-shade transition-[scale] duration-300 motion-reduce:transition-none",
            isComplete ? "scale-y-100 delay-800" : "scale-y-0"
          )}
        />
        <g
          className={cn(
            "origin-[280px_358px] transition-[scale] duration-300 ease-[cubic-bezier(0.34,1.4,0.64,1)] motion-reduce:transition-none",
            isComplete ? "scale-100 delay-1000" : "scale-0"
          )}
        >
          <circle cx="280" cy="358" r="32" className="fill-mascot-paper" />
          <path d={KEYHOLE_PATH} className="fill-mascot-ink" />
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
            {address || t("addressPlaceholder")}
          </p>
        </foreignObject>
      </svg>
    </div>
  )
}
