import { LocaleSwitcher } from "@/components/shared/locale-switcher"
import { Logo } from "@/components/shared/logo"

type OnboardingLayoutViewProps = {
  children: React.ReactNode
}

export function OnboardingLayoutView({ children }: OnboardingLayoutViewProps) {
  return (
    <div className="flex min-h-svh flex-1 flex-col px-5 py-5 sm:px-8">
      <header className="flex items-center justify-between">
        <Logo />
        <LocaleSwitcher />
      </header>
      <main className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center py-10">
        {children}
      </main>
    </div>
  )
}
