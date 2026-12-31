import { useTranslations } from "next-intl"
import { ShowcaseSortingLine } from "@/modules/auth/ui/components/showcase-sorting-line"

export function AuthShowcase() {
  const t = useTranslations("auth.showcase")

  return (
    <aside className="sticky top-0 hidden h-svh flex-col justify-between gap-8 overflow-hidden bg-showcase py-12 text-secondary-foreground lg:flex xl:py-16">
      <div className="flex flex-col gap-5 px-10 motion-safe:animate-in motion-safe:duration-700 motion-safe:fade-in motion-safe:slide-in-from-bottom-4 xl:px-14">
        <h2 className="site-title max-w-xl">{t("title")}</h2>
        <p className="site-lead max-w-md">{t("description")}</p>
      </div>
      <ShowcaseSortingLine />
      <p className="site-body px-10 xl:px-14">{t("promise")}</p>
    </aside>
  )
}
