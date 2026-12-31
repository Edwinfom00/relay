import "server-only"
import { db } from "@/db"
import { userPreference } from "@/db/preferences-schema"
import type { Locale } from "@/lib/i18n/config"

type Preferences = {
  locale: Locale
  timeZone: string
}

export async function savePreferences(
  userId: string,
  preferences: Preferences
) {
  await db
    .insert(userPreference)
    .values({ userId, ...preferences })
    .onConflictDoUpdate({
      target: userPreference.userId,
      set: { ...preferences, updatedAt: new Date() },
    })
}
