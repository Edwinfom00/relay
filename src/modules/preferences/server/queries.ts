import "server-only"
import { eq } from "drizzle-orm"
import { db } from "@/db"
import { userPreference } from "@/db/preferences-schema"

export async function getPreferences(userId: string) {
  const [preferences] = await db
    .select({
      locale: userPreference.locale,
      timeZone: userPreference.timeZone,
    })
    .from(userPreference)
    .where(eq(userPreference.userId, userId))
  return preferences
}
