import Link from "next/link"
import { useTranslations } from "next-intl"
import { DisplayControls } from "@/components/shared/display-controls"
import { Logo } from "@/components/shared/logo"
import { SiteSurface } from "@/components/shared/site-surface"

type SplitSurfaceProps = {
  panel: React.ReactNode
  children: React.ReactNode
}

export function SplitSurface({ panel, children }: SplitSurfaceProps) {
  const t = useTranslations("common")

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
          <DisplayControls />
        </header>
        <main className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center py-10">
          {children}
        </main>
      </div>
      {panel}
    </SiteSurface>
  )
}
