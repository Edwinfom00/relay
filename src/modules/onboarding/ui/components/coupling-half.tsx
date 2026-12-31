import { cn } from "@/lib/utils"
import { COUPLING_TEETH } from "@/modules/onboarding/constants/access-coupling"

type CouplingHalfProps = {
  side: "provider" | "relay"
  icon: React.ReactNode
  title: string
  status?: string
  items: { key: string; text: string }[]
}

const FIRST_ITEM_MS = 600

const ITEM_STEP_MS = 130

const TEETH = Array.from({ length: COUPLING_TEETH }, (_, index) => index)

export function CouplingHalf({
  side,
  icon,
  title,
  status,
  items,
}: CouplingHalfProps) {
  const isRelay = side === "relay"
  const fill = isRelay ? "bg-showcase" : "bg-primary"

  return (
    <section
      className={cn(
        "relative flex min-w-0 flex-1 [translate:var(--shift)] flex-col motion-safe:animate-in motion-safe:duration-1000 motion-safe:ease-[cubic-bezier(0.22,1,0.36,1)] motion-safe:fill-mode-both sm:flex-row",
        isRelay
          ? "text-white [--shift:0_calc(var(--gap)*var(--drift))] motion-safe:slide-in-from-right-full max-sm:shadow-[0_var(--reach)_0_0_var(--showcase)] max-sm:-mt-(--tooth) sm:-ml-(--tooth) sm:[--shift:calc(var(--gap)*var(--drift))_0]"
          : "text-primary-foreground [--shift:0_calc(var(--gap)*var(--drift)*-1)] motion-safe:slide-in-from-left-full sm:[--shift:calc(var(--gap)*var(--drift)*-1)_0]"
      )}
    >
      <div
        className={cn(
          "flex min-w-0 flex-1 flex-col px-5 py-7 sm:py-10",
          fill,
          isRelay
            ? "order-2 sm:items-start sm:pl-10 lg:pl-16"
            : "sm:items-end sm:pr-10 lg:pr-16"
        )}
      >
        <div className="flex w-full flex-col gap-5 sm:max-w-md">
          <div className="flex min-h-14 items-center gap-3">
            <span className="flex size-12 shrink-0 items-center justify-center rounded-md bg-white text-black">
              {icon}
            </span>
            <div className="flex min-w-0 flex-col">
              <h2 className="site-heading">{title}</h2>
              {status && (
                <p
                  key={status}
                  className="text-sm text-white/80 motion-safe:animate-in motion-safe:duration-500 motion-safe:fade-in"
                >
                  {status}
                </p>
              )}
            </div>
          </div>
          <ul className="flex flex-col">
            {items.map(({ key, text }, index) => (
              <li
                key={key}
                className="site-body border-t border-current/20 py-2.5 text-pretty motion-safe:animate-in motion-safe:duration-700 motion-safe:fill-mode-both motion-safe:fade-in motion-safe:slide-in-from-bottom-4"
                style={{
                  animationDelay: `${FIRST_ITEM_MS + index * ITEM_STEP_MS}ms`,
                }}
              >
                {text}
              </li>
            ))}
          </ul>
        </div>
      </div>
      <div
        aria-hidden="true"
        className={cn(
          "flex h-(--tooth) shrink-0 sm:h-auto sm:w-(--tooth) sm:flex-col",
          isRelay && "order-1"
        )}
      >
        {TEETH.map((index) => (
          <span
            key={index}
            className={cn(
              "flex-1",
              index % 2 === (isRelay ? 1 : 0) && [
                fill,
                isRelay
                  ? "max-sm:-mb-px sm:-mr-px"
                  : "max-sm:-mt-px sm:-ml-px",
              ]
            )}
          />
        ))}
      </div>
    </section>
  )
}
