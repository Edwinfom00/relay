import { NextIntlClientProvider } from "next-intl"
import { getLocale } from "next-intl/server"
import { DocumentLocale } from "./document-locale"

type IntlProviderProps = {
  children: React.ReactNode
}

export async function IntlProvider({ children }: IntlProviderProps) {
  const locale = await getLocale()

  return (
    <NextIntlClientProvider>
      <DocumentLocale locale={locale} />
      {children}
    </NextIntlClientProvider>
  )
}
