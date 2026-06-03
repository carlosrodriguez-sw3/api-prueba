import { z } from "zod";

const sportNameSchema = z.string().trim().min(3).max(30);

export const createSportSchema = z
  .object({
    name: sportNameSchema,
    players: z.number().int().min(1).max(50),
    active: z.boolean().optional(),
  })
  .strict();

export const createSportsBulkSchema = z.array(createSportSchema).min(1);

export const updateSportSchema = createSportSchema
  .partial()
  .refine((body) => Object.keys(body).length > 0, {
    message: "At least one field is required",
  });

export const sportsPaginationSchema = z.object({
  page: z.coerce.number().int().min(1).optional(),
  limit: z.coerce.number().int().min(1).max(100).optional(),
});
