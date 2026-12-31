import { Suspense } from "react"
import type { Metadata } from "next"
import { Geist_Mono, Inter } from "next/font/google"
import { getTranslations } from "next-intl/server"
import { GlobalProvider } from "@/components/shared/global-provider"
import { IntlProvider } from "@/components/shared/intl-provider"
import { DEFAULT_LOCALE } from "@/lib/i18n/config"
import "./globals.css"

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
})

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
})

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("site.metadata")

  return {
    title: { default: t("title"), template: "%s | Relay" },
    description: t("description"),
    applicationName: "Relay",
  }
}

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang={DEFAULT_LOCALE}
      suppressHydrationWarning
      className={`${inter.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <GlobalProvider>
          <Suspense>
            <IntlProvider>{children}</IntlProvider>
          </Suspense>
        </GlobalProvider>
      </body>
    </html>
  )
}
