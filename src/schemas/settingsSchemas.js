import { z } from 'zod'

export const settingsSchema = z.object({
  shopName: z.string().trim().min(1, 'Shop name is required').max(100, 'Max 100 characters'),
  shopAddress: z.string().trim().max(255, 'Max 255 characters').optional().or(z.literal('')),
  shopPhone: z.string().trim().max(30, 'Max 30 characters').optional().or(z.literal('')),
  receiptFooter: z.string().trim().max(255, 'Max 255 characters').optional().or(z.literal('')),
  serviceChargePercent: z.coerce
    .number({ invalid_type_error: 'Enter a valid percentage' })
    .min(0, 'Must be 0 or greater')
    .max(100, 'Cannot exceed 100%'),
  maxCashierDiscountPercent: z.coerce
    .number({ invalid_type_error: 'Enter a valid percentage' })
    .min(0, 'Must be 0 or greater')
    .max(100, 'Cannot exceed 100%'),
})
