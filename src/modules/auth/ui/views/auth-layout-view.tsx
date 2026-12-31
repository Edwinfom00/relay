import Link from "next/link"
import { useTranslations } from "next-intl"
import { LocaleSwitcher } from "@/components/shared/locale-switcher"
import { Logo } from "@/components/shared/logo"
import { SiteSurface } from "@/components/shared/site-surface"
import { AuthShowcase } from "@/modules/auth/ui/components/auth-showcase"

type AuthLayoutViewProps = {
  children: React.ReactNode
}

export function AuthLayoutView({ children }: AuthLayoutViewProps) {
  const t = useTranslations("auth.shared")

  return (
    <SiteSurface className="min-h-svh lg:grid lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">
      <div className="flex flex-1 flex-col px-5 py-5 sm:px-8">
        <header className="flex items-center justify-between">
          <Link
            href="/"
            aria-label={t("home")}
            className="rounded-md outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
          >
            <Logo />
          </Link>
          <LocaleSwitcher />
        </header>
        <main className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center py-10">
          {children}
        </main>
      </div>
      <AuthShowcase />
    </SiteSurface>
  )
}
