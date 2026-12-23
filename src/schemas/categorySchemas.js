import { z } from 'zod'

export const categorySchema = z.object({
  name: z.string().trim().min(1, 'Category name is required').max(60, 'Max 60 characters'),
  displayOrder: z.coerce
    .number({ invalid_type_error: 'Display order must be a number' })
    .int('Must be a whole number')
    .min(0, 'Must be 0 or greater'),
  active: z.boolean().default(true),
})
