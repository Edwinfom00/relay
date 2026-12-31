import Link from "next/link"
import { useTranslations } from "next-intl"
import { FailureState } from "@/components/shared/failure-state"
import { buttonVariants } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { BackButton } from "@/modules/site/ui/components/back-button"
import { FailurePage } from "@/modules/site/ui/components/failure-page"

export function NotFoundView() {
  const t = useTranslations("site.notFound")

  return (
    <FailurePage>
      <FailureState
        digits={["4", "4"]}
        mood="watching"
        ringText={t("ring")}
        title={t("title")}
        description={t("description")}
      >
        <Link
          href="/"
          className={cn(
            buttonVariants({ variant: "secondary" }),
            "h-10 rounded-md px-5"
          )}
        >
          {t("home")}
        </Link>
        <BackButton />
      </FailureState>
    </FailurePage>
  )
}
