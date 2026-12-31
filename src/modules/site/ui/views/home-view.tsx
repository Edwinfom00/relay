import { getTranslations } from "next-intl/server"
import { LocaleSwitcher } from "@/components/shared/locale-switcher"
import { SiteSurface } from "@/components/shared/site-surface"
import { Badge } from "@/components/ui/badge"
import { PRINCIPLES } from "../../constants"
import { TwoToneHeading } from "../components/two-tone-heading"

export async function HomeView() {
  const t = await getTranslations("site")

  return (
    <SiteSurface className="sm:p-5">
      <main className="flex flex-1 flex-col bg-background">
        <div className="bg-linear-to-b from-secondary via-accent to-background">
          <header className="flex items-center justify-between border-b border-foreground/10 px-5 py-3 sm:px-8">
            <span className="font-heading text-2xl tracking-tight">Relay</span>
            <LocaleSwitcher className="text-foreground" />
          </header>
          <section className="mx-auto flex max-w-5xl flex-col items-center gap-8 px-5 py-24 text-center sm:py-36">
            <Badge className="rounded-md">{t("status")}</Badge>
            <TwoToneHeading
              as="h1"
              title={t("hero.title")}
              titleMuted={t("hero.titleMuted")}
              className="site-display"
            />
            <p className="site-lead max-w-2xl text-muted-foreground">
              {t("hero.lead")}
            </p>
          </section>
        </div>
        <section className="mx-auto grid w-full max-w-6xl gap-12 px-5 py-20 sm:px-8 lg:grid-cols-2 lg:py-28">
          <div className="flex flex-col gap-6">
            <p className="site-eyebrow">{t("principles.eyebrow")}</p>
            <TwoToneHeading
              as="h2"
              title={t("principles.title")}
              titleMuted={t("principles.titleMuted")}
              className="site-title"
            />
          </div>
          <ul className="flex flex-col divide-y border-y">
            {PRINCIPLES.map((principle) => (
              <li key={principle} className="flex flex-col gap-2 py-7">
                <h3 className="site-heading">
                  {t(`principles.items.${principle}.title`)}
                </h3>
                <p className="site-body text-muted-foreground">
                  {t(`principles.items.${principle}.description`)}
                </p>
              </li>
            ))}
          </ul>
        </section>
      </main>
    </SiteSurface>
  )
}
