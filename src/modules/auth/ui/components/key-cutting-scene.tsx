"use client"

import { cn } from "@/lib/utils"
import {
  KEY_BLADE_EDGE,
  KEY_INSERT_DISTANCE,
  KEY_NOTCH_DEPTHS,
  KEY_NOTCH_GAP,
  KEY_NOTCH_START,
} from "@/modules/auth/constants/scenes"
import { useAuthScene } from "@/modules/auth/hooks/use-auth-scene"

const NOTCH_HALF_WIDTH = 14

const NOTCHES = KEY_NOTCH_DEPTHS.map((depth, index) => {
  const x = KEY_NOTCH_START + index * KEY_NOTCH_GAP
  const edge = KEY_BLADE_EDGE
  return {
    x,
    path: `M${x - NOTCH_HALF_WIDTH} ${edge}L${x} ${edge - depth}L${x + NOTCH_HALF_WIDTH} ${edge}Z`,
  }
})

export function KeyCuttingScene() {
  const { notchCount, isComplete } = useAuthScene()

  return (
    <div
      aria-hidden="true"
      className="flex min-h-0 flex-1 items-center justify-center"
    >
      <svg
        viewBox="0 0 680 360"
        className="h-full w-full overflow-visible"
      >
        <g className="motion-safe:animate-in motion-safe:duration-1000 motion-safe:fade-in motion-safe:slide-in-from-left-40">
          <g
            className="transition-[translate] duration-900 ease-[cubic-bezier(0.5,0,0.2,1)] motion-reduce:transition-none"
            style={{ translate: isComplete ? `${KEY_INSERT_DISTANCE}px 0` : "0 0" }}
          >
            <circle
              cx="98"
              cy="180"
              r="58"
              strokeWidth="36"
              className="fill-none stroke-background"
            />
            <path
              d={`M160 154H482L500 180L482 ${KEY_BLADE_EDGE - 1}H160Z`}
              className="fill-background"
            />
            <path
              d="M190 168H470"
              strokeWidth="4"
              strokeLinecap="round"
              className="stroke-foreground/20"
            />
            {NOTCHES.map(({ x, path }, index) => (
              <path
                key={x}
                d={path}
                className="fill-showcase transition-[scale] duration-300 ease-out motion-reduce:transition-none"
                style={{
                  transformOrigin: `${x}px ${KEY_BLADE_EDGE}px`,
                  scale: index < notchCount ? "1 1" : "1 0",
                }}
              />
            ))}
          </g>
        </g>
        <rect
          x="520"
          y="10"
          width="1200"
          height="340"
          rx="8"
          className="fill-background"
        />
        <rect
          x="520"
          y="146"
          width="10"
          height="68"
          className="fill-showcase"
        />
        <circle
          cx="612"
          cy="180"
          r="42"
          strokeWidth="5"
          className={cn(
            "transition-colors duration-300 motion-reduce:transition-none",
            isComplete
              ? "fill-secondary stroke-secondary delay-800"
              : "fill-background stroke-foreground"
          )}
        />
        <path
          d="M592 181L607 196L634 166"
          strokeWidth="7"
          strokeLinecap="round"
          strokeLinejoin="round"
          className={cn(
            "origin-[612px_180px] fill-none stroke-white transition-[scale] duration-300 ease-[cubic-bezier(0.34,1.4,0.64,1)] motion-reduce:transition-none",
            isComplete ? "scale-100 delay-900" : "scale-0"
          )}
        />
        <rect
          x="607"
          y="160"
          width="10"
          height="40"
          rx="5"
          className={cn(
            "origin-[612px_180px] fill-foreground transition-[scale,rotate] duration-300 motion-reduce:transition-none",
            isComplete ? "scale-0 rotate-90 delay-700" : "scale-100"
          )}
        />
      </svg>
    </div>
  )
}
