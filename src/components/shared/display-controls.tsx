import { LocaleSwitcher } from "@/components/shared/locale-switcher"
import { ThemeSwitcher } from "@/components/shared/theme-switcher"

export function DisplayControls() {
  return (
    <div className="flex items-center gap-2">
      <LocaleSwitcher />
      <ThemeSwitcher />
    </div>
  )
}
