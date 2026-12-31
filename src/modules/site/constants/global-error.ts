import type { Locale } from "@/lib/i18n/config"

type GlobalErrorCopy = {
  metaTitle: string
  ring: string
  title: string
  description: string
  reference: string
  retry: string
}

export const GLOBAL_ERROR_COPY: Record<Locale, GlobalErrorCopy> = {
  en: {
    metaTitle: "Relay could not load",
    ring: "DELIVERY DELAYED • PLEASE TRY AGAIN • ",
    title: "Relay could not load.",
    description:
      "The problem is on our side. Try again, or come back in a few minutes.",
    reference: "Reference:",
    retry: "Try again",
  },
  fr: {
    metaTitle: "Relay n’a pas pu se charger",
    ring: "COURRIER RETARDÉ • VEUILLEZ RÉESSAYER • ",
    title: "Relay n’a pas pu se charger.",
    description:
      "Le problème vient de chez nous. Réessayez, ou revenez dans quelques minutes.",
    reference: "Référence :",
    retry: "Réessayer",
  },
}
