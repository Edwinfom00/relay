"use client"

import { useTranslations } from "next-intl"
import { FaGithub } from "react-icons/fa6"
import { FcGoogle } from "react-icons/fc"
import { Button } from "@/components/ui/button"
import { FieldSeparator } from "@/components/ui/field"
import { Spinner } from "@/components/ui/spinner"
import { SOCIAL_PROVIDERS } from "@/modules/auth/constants"
import { useSocialSignIn } from "@/modules/auth/hooks/use-social-sign-in"

const PROVIDER_ICONS = { google: FcGoogle, github: FaGithub }

export function SocialSignInButtons() {
  const t = useTranslations("auth.shared")
  const { signInWith, isPending, pendingProvider } = useSocialSignIn()

  return (
    <div className="flex flex-col gap-2.5">
      {SOCIAL_PROVIDERS.map((provider) => {
        const ProviderIcon = PROVIDER_ICONS[provider]
        return (
          <Button
            key={provider}
            variant="outline"
            className="h-10 w-full rounded-md"
            disabled={isPending}
            onClick={() => signInWith(provider)}
          >
            {pendingProvider === provider ? (
              <Spinner data-icon="inline-start" />
            ) : (
              <ProviderIcon data-icon="inline-start" aria-hidden="true" />
            )}
            {t(`providers.${provider}`)}
          </Button>
        )
      })}
      <FieldSeparator className="mt-1.5 mb-0">
        {t("socialDivider")}
      </FieldSeparator>
    </div>
  )
}
