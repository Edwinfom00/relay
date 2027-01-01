import type { z } from "zod"
import { insertPushSubscriptionSchema } from "@/db/push-subscription-schema"

export const saveNotificationsSchema = insertPushSubscriptionSchema.pick({
  endpoint: true,
  p256dh: true,
  auth: true,
})

export type SaveNotificationsValues = z.infer<typeof saveNotificationsSchema>
