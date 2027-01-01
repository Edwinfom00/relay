import { z } from "zod"
import { insertFavoriteContactSchema } from "@/db/favorite-contact-schema"

export const favoriteContactSchema = insertFavoriteContactSchema
  .pick({ address: true, name: true })
  .extend({ isFavorite: z.boolean() })

export type FavoriteContactValues = z.infer<typeof favoriteContactSchema>
