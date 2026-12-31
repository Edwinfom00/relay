import Link from "next/link"
import { useTranslations } from "next-intl"
import { DisplayControls } from "@/components/shared/display-controls"
import { Logo } from "@/components/shared/logo"
import { SiteSurface } from "@/components/shared/site-surface"

type FailurePageProps = {
  children: React.ReactNode
}

export function FailurePage({ children }: FailurePageProps) {
  const t = useTranslations("common")

  return (
    <SiteSurface className="min-h-svh overflow-x-clip">
      <header className="flex items-center justify-between px-5 py-5 sm:px-8">
        <Link
          href="/"
          aria-label={t("home")}
          className="rounded-md outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          <Logo />
        </Link>
        <DisplayControls />
      </header>
      <main className="flex flex-1 flex-col">{children}</main>
    </SiteSurface>
  )
}
