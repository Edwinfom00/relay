import { useTranslations } from "next-intl"
import { Kbd } from "@/components/ui/kbd"
import {
  READING_KEYS,
  SHORTCUT_NAMES,
} from "@/modules/inbox/constants/reading"

export function ShortcutList() {
  const t = useTranslations("inbox.reading")

  return (
    <dl
      aria-label={t("shortcutsLabel")}
      className="grid w-full max-w-sm grid-cols-2 gap-x-8 gap-y-2.5 border-t border-dashed pt-6 max-md:hidden"
    >
      {SHORTCUT_NAMES.map((name) => (
        <div key={name} className="flex items-center justify-between gap-3">
          <dt className="app-meta text-left text-muted-foreground">
            {t(`shortcuts.${name}`)}
          </dt>
          <dd>
            <Kbd className="capitalize">
              {READING_KEYS[name] === "escape" ? "Esc" : READING_KEYS[name]}
            </Kbd>
          </dd>
        </div>
      ))}
    </dl>
  )
}
