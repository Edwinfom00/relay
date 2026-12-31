import { MailIcon } from "lucide-react"
import { cn } from "@/lib/utils"

type IconProps = Omit<React.ComponentProps<"svg">, "children" | "viewBox">

function GmailIcon(props: IconProps) {
  return (
    <svg viewBox="28 28 200 200" aria-hidden="true" {...props}>
      <path
        fill="#4285f4"
        d="M41.636 203.039h31.818v-77.273L28 91.676v97.727c0 7.545 6.114 13.636 13.636 13.636"
      />
      <path
        fill="#34a853"
        d="M182.545 203.039h31.819c7.545 0 13.636-6.114 13.636-13.636V91.675l-45.455 34.091"
      />
      <path
        fill="#fbbc04"
        d="M182.545 66.675v59.091L228 91.676V73.492c0-16.863-19.25-26.477-32.727-16.363"
      />
      <path
        fill="#ea4335"
        d="M73.455 125.766v-59.09L128 107.583l54.545-40.909v59.091L128 166.675"
      />
      <path
        fill="#c5221f"
        d="M28 73.493v18.182l45.454 34.091v-59.09L60.727 57.13C47.227 47.016 28 56.63 28 73.493"
      />
    </svg>
  )
}

function OutlookIcon(props: IconProps) {
  return (
    <svg viewBox="2 2 28 28" fill="#0072c6" aria-hidden="true" {...props}>
      <path d="M19.484 7.937v5.477l1.916 1.205a.5.5 0 0 0 .21 0l8.238-5.554a1.174 1.174 0 0 0-.959-1.128Z" />
      <path d="m19.484 15.457l1.747 1.2a.52.52 0 0 0 .543 0c-.3.181 8.073-5.378 8.073-5.378v10.066a1.408 1.408 0 0 1-1.49 1.555h-8.874zm-9.044-2.525a1.61 1.61 0 0 0-1.42.838a4.13 4.13 0 0 0-.526 2.218A4.05 4.05 0 0 0 9.02 18.2a1.6 1.6 0 0 0 2.771.022a4 4 0 0 0 .515-2.2a4.37 4.37 0 0 0-.5-2.281a1.54 1.54 0 0 0-1.366-.809" />
      <path d="M2.153 5.155v21.427L18.453 30V2Zm10.908 14.336a3.23 3.23 0 0 1-2.7 1.361a3.19 3.19 0 0 1-2.64-1.318A5.46 5.46 0 0 1 6.706 16.1a5.87 5.87 0 0 1 1.036-3.616a3.27 3.27 0 0 1 2.744-1.384a3.12 3.12 0 0 1 2.61 1.321a5.64 5.64 0 0 1 1 3.484a5.76 5.76 0 0 1-1.035 3.586" />
    </svg>
  )
}

function YahooIcon({ className, ...props }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      className={cn("fill-[#5f01d1] dark:fill-[#a066ff]", className)}
      {...props}
    >
      <path d="m18.86 1.56l-4.59 10.31h5.13L24 1.56h-5.14M0 6.71l5.15 11.56l-1.85 4.17h4.53l6.86-15.73h-4.5l-2.8 6.73l-2.77-6.73H0m15.62 6.16c-1.67 0-2.91 1.25-2.91 2.71c0 1.42 1.2 2.61 2.79 2.61c1.68 0 2.93-1.23 2.93-2.69c0-1.47-1.2-2.63-2.81-2.63Z" />
    </svg>
  )
}

function ImapIcon({ className, ...props }: IconProps) {
  return (
    <MailIcon
      aria-hidden="true"
      className={cn("text-foreground", className)}
      {...props}
    />
  )
}

export const MAIL_PROVIDERS = ["gmail", "outlook", "yahoo", "imap"] as const

export type MailProvider = (typeof MAIL_PROVIDERS)[number]

const MAIL_PROVIDER_ICONS: Record<
  MailProvider,
  (props: IconProps) => React.ReactNode
> = {
  gmail: GmailIcon,
  outlook: OutlookIcon,
  yahoo: YahooIcon,
  imap: ImapIcon,
}

type MailProviderIconProps = IconProps & {
  provider: MailProvider
}

export function MailProviderIcon({
  provider,
  ...props
}: MailProviderIconProps) {
  const ProviderIcon = MAIL_PROVIDER_ICONS[provider]
  return <ProviderIcon {...props} />
}
