"use client"

import { useRouter } from "next/navigation"
import { useTranslations } from "next-intl"
import { Button } from "@/components/ui/button"

export function BackButton() {
  const t = useTranslations("site.notFound")
  const router = useRouter()

  return (
    <Button
      variant="outline"
      className="h-10 rounded-md px-5"
      onClick={() => router.back()}
    >
      {t("back")}
    </Button>
  )
}
