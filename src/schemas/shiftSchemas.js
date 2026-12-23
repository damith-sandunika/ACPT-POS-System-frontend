import { z } from 'zod'
import { CASH_MOVEMENT_TYPES } from '@/lib/constants'

export const openShiftSchema = z.object({
  openingFloat: z.coerce
    .number({ invalid_type_error: 'Opening float must be a number' })
    .min(0, 'Opening float cannot be negative'),
  notes: z.string().trim().max(255, 'Max 255 characters').optional().or(z.literal('')),
})

export const cashMovementSchema = z.object({
  type: z.enum([CASH_MOVEMENT_TYPES.CASH_IN, CASH_MOVEMENT_TYPES.CASH_OUT]),
  amount: z.coerce
    .number({ invalid_type_error: 'Amount must be a number' })
    .positive('Amount must be greater than 0'),
  reason: z
    .string()
    .trim()
    .min(2, 'Please provide a reason (at least 2 characters)')
    .max(255, 'Max 255 characters'),
})

export const closeShiftSchema = z.object({
  countedCash: z.coerce
    .number({ invalid_type_error: 'Counted cash must be a number' })
    .min(0, 'Counted cash cannot be negative'),
  notes: z.string().trim().max(255, 'Max 255 characters').optional().or(z.literal('')),
})
