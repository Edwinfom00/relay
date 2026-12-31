import { Logo } from "@/components/shared/logo"
import { SidebarToggle } from "./sidebar-toggle"

export function MobileBar() {
  return (
    <header className="sticky top-0 z-10 flex h-12 shrink-0 items-center gap-2 border-b bg-background px-3 md:hidden">
      <SidebarToggle />
      <Logo size={22} />
    </header>
  )
}
