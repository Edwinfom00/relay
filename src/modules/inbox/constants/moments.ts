import {
  BriefcaseBusinessIcon,
  CoffeeIcon,
  MoonStarIcon,
  SofaIcon,
  SunIcon,
  SunriseIcon,
  type LucideIcon,
} from "lucide-react"
import type { MomentPreset } from "@/lib/local-moment"

export const MOMENT_ICONS: Record<MomentPreset, LucideIcon> = {
  laterToday: CoffeeIcon,
  evening: MoonStarIcon,
  tomorrow: SunriseIcon,
  tomorrowAfternoon: SunIcon,
  weekend: SofaIcon,
  monday: BriefcaseBusinessIcon,
}
