import { z } from 'zod'
import { DISCOUNT_TYPES, PAYMENT_METHODS } from '@/lib/constants'

export const discountSchema = z
  .object({
    discountType: z.enum([DISCOUNT_TYPES.PERCENTAGE, DISCOUNT_TYPES.FIXED]),
    discountValue: z.coerce
      .number({ invalid_type_error: 'Enter a valid number' })
      .min(0, 'Discount cannot be negative'),
    note: z.string().trim().max(150, 'Max 150 characters').optional().or(z.literal('')),
  })
  .refine(
    (data) => (data.discountType === DISCOUNT_TYPES.PERCENTAGE ? data.discountValue <= 100 : true),
    {
      message: 'Percentage discount cannot exceed 100%',
      path: ['discountValue'],
    }
  )

export const cancelRefundSchema = z.object({
  reason: z.string().trim().min(3, 'Please provide a reason (at least 3 characters)').max(255),
})

export function createPaymentSchema(grandTotal) {
  return z
    .object({
      method: z.enum([
        PAYMENT_METHODS.CASH,
        PAYMENT_METHODS.CARD,
        PAYMENT_METHODS.LANKA_QR,
        PAYMENT_METHODS.BANK_TRANSFER,
      ]),
      amountTendered: z.coerce.number().optional(),
      cardReference: z.string().trim().max(50, 'Max 50 characters').optional().or(z.literal('')),
    })
    .refine(
      (data) => {
        if (data.method !== PAYMENT_METHODS.CASH) return true
        return Number.isFinite(data.amountTendered) && data.amountTendered >= grandTotal
      },
      {
        message: 'Amount tendered must be at least the grand total',
        path: ['amountTendered'],
      }
    )
}
