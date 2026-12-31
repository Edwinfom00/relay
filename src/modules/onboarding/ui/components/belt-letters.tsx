import type { MailProvider } from "@/components/shared/mail-provider-icon"
import { cn } from "@/lib/utils"
import type { DrawerEnvelopeKind } from "@/modules/onboarding/constants/mail-drawer"
import { BELT_LETTERS } from "@/modules/onboarding/constants/sorting-line"
import { DrawerEnvelope } from "@/modules/onboarding/ui/components/drawer-envelope"

type BeltLettersProps = {
  side: "incoming" | "outgoing"
  kind?: DrawerEnvelopeKind
  provider: MailProvider
  isMoving: boolean
}

export function BeltLetters({
  side,
  kind,
  provider,
  isMoving,
}: BeltLettersProps) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        "relative h-full min-w-0 flex-1 overflow-x-clip",
        side === "outgoing" && "order-last"
      )}
    >
      {kind && (
        <div
          key={kind}
          className={cn(
            "absolute bottom-0 motion-safe:animate-in motion-safe:duration-1000 motion-safe:fade-in motion-safe:slide-in-from-left-24",
            side === "incoming" ? "right-0" : "left-0"
          )}
        >
          <div
            className={cn(
              "flex w-max motion-safe:animate-belt-advance",
              side === "incoming"
                ? "-mr-[calc(var(--letter)*0.2)]"
                : "-ml-[calc(var(--letter)*2.3)]"
            )}
            style={{ animationPlayState: isMoving ? "running" : "paused" }}
          >
            {BELT_LETTERS.map(({ key, tilt }) => (
              <svg
                key={key}
                viewBox="0 0 300 200"
                className="mx-[calc(var(--letter)*0.1)] block w-(--letter) shrink-0 overflow-visible"
              >
                <g transform={`rotate(${tilt} 150 200)`}>
                  <DrawerEnvelope kind={kind} provider={provider} />
                </g>
              </svg>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
