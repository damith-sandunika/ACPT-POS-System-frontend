import { z } from 'zod'

export const tableSchema = z.object({
  name: z.string().trim().min(1, 'Table name is required').max(30, 'Max 30 characters'),
  capacity: z.coerce
    .number({ invalid_type_error: 'Capacity must be a number' })
    .int('Capacity must be a whole number')
    .min(1, 'Minimum capacity is 1')
    .max(50, 'Maximum capacity is 50'),
  area: z.string().trim().max(40, 'Max 40 characters').optional().or(z.literal('')),
  displayOrder: z.coerce
    .number({ invalid_type_error: 'Display order must be a number' })
    .int('Display order must be a whole number')
    .min(0, 'Display order cannot be negative')
    .default(0),
  active: z.boolean().default(true),
})
