"use client"

import { useTranslations } from "next-intl"
import { cn } from "@/lib/utils"
import { CODE_ROLLER_REST_DIGITS } from "@/modules/auth/constants/scenes"
import { useAuthScene } from "@/modules/auth/hooks/use-auth-scene"
import { CodeRoller } from "@/modules/auth/ui/components/code-roller"
import { Postmark } from "@/modules/auth/ui/components/postmark"

export function CodeStampScene() {
  const t = useTranslations("auth.verifyEmailShowcase")
  const { address, code, isComplete } = useAuthScene()

  return (
    <div
      aria-hidden="true"
      className="flex min-h-0 flex-1 flex-col justify-center gap-3 px-10 [--roller-cell:4.25rem] xl:px-14 [@media(min-height:860px)]:[--roller-cell:6rem]"
    >
      <div className="grid grid-cols-6 gap-2 motion-safe:animate-in motion-safe:duration-700 motion-safe:fade-in motion-safe:slide-in-from-bottom-8 xl:gap-3">
        {CODE_ROLLER_REST_DIGITS.map((restDigit, index) => (
          <CodeRoller
            key={index}
            digit={code[index]}
            restDigit={restDigit}
            isStamped={isComplete}
          />
        ))}
      </div>
      <div className="relative flex h-32 items-end overflow-hidden rounded-md bg-background p-5 text-foreground motion-safe:animate-in motion-safe:duration-700 motion-safe:fade-in motion-safe:slide-in-from-bottom-12">
        <p
          className={cn(
            "w-3/5 truncate border-b border-foreground/20 pb-1.5 text-lg",
            !address && "text-foreground/35"
          )}
        >
          {address || t("addressPlaceholder")}
        </p>
        <Postmark
          label={t("postmark")}
          className={cn(
            "absolute top-3 right-4 h-26 w-auto -rotate-6 transition-[scale,opacity] duration-300 ease-[cubic-bezier(0.34,1.4,0.64,1)] motion-reduce:transition-none",
            isComplete ? "scale-100 opacity-100" : "scale-160 opacity-0"
          )}
        />
      </div>
    </div>
  )
}
