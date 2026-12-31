"use client"

import { useTranslations } from "next-intl"
import { Logo } from "@/components/shared/logo"
import { cn } from "@/lib/utils"
import { useSignUpDraft } from "@/modules/auth/hooks/use-sign-up-draft"
import { Postmark } from "@/modules/auth/ui/components/postmark"

type AddressLineProps = {
  value: string
  placeholder: string
  className?: string
}

function AddressLine({ value, placeholder, className }: AddressLineProps) {
  return (
    <p
      className={cn(
        "truncate border-b border-foreground/20 pb-1.5 transition-colors",
        !value && "text-foreground/35",
        className
      )}
    >
      {value || placeholder}
    </p>
  )
}

export function AddressedEnvelope() {
  const t = useTranslations("auth.signUpShowcase")
  const { draft, isComplete } = useSignUpDraft()

  return (
    <div
      aria-hidden="true"
      className="flex min-h-0 flex-1 items-center justify-center px-10 xl:px-14"
    >
      <div className="relative w-full max-w-136 motion-safe:animate-envelope-arrive">
        <div className="absolute inset-0 translate-x-3 translate-y-4 rotate-3 rounded-md bg-secondary" />
        <div className="relative flex aspect-8/5 -rotate-3 flex-col justify-between overflow-hidden rounded-md bg-background p-[6%] text-foreground motion-safe:animate-envelope-float">
          <div className="flex items-start justify-between">
            <Logo size={26} />
            <div className="stamp-edge bg-secondary p-1.5">
              <div className="flex h-21 w-17 items-center justify-center border border-white/60 text-white">
                <Logo variant="mark" size={36} />
              </div>
            </div>
          </div>
          <Postmark
            label={t("postmark")}
            className={cn(
              "absolute top-[8%] right-[15%] w-[42%] transition-[scale,opacity] duration-300 ease-[cubic-bezier(0.34,1.4,0.64,1)] motion-reduce:transition-none",
              isComplete ? "scale-100 opacity-100" : "scale-160 opacity-0"
            )}
          />
          <div className="ml-auto flex w-3/5 flex-col gap-3">
            <AddressLine
              value={draft.name}
              placeholder={t("namePlaceholder")}
              className="font-heading text-3xl tracking-[-0.04em]"
            />
            <AddressLine
              value={draft.email}
              placeholder={t("emailPlaceholder")}
              className="text-base"
            />
          </div>
        </div>
      </div>
    </div>
  )
}
