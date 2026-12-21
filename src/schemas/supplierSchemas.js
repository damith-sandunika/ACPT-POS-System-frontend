import { z } from 'zod'

export const supplierSchema = z.object({
  name: z.string().trim().min(1, 'Supplier name is required').max(120, 'Max 120 characters'),
  phone: z.string().trim().min(7, 'Phone number is required').max(20, 'Max 20 characters'),
  email: z
    .string()
    .trim()
    .email('Invalid email address')
    .max(100, 'Max 100 characters')
    .optional()
    .or(z.literal('')),
  address: z.string().trim().max(255, 'Max 255 characters').optional().or(z.literal('')),
  notes: z.string().trim().max(255, 'Max 255 characters').optional().or(z.literal('')),
  active: z.boolean().default(true),
})

export const purchaseItemSchema = z.object({
  ingredientId: z.coerce
    .number({ invalid_type_error: 'Select an ingredient' })
    .positive('Select an ingredient'),
  quantity: z.coerce
    .number({ invalid_type_error: 'Quantity is required' })
    .positive('Quantity must be greater than 0'),
  unitCost: z.coerce
    .number({ invalid_type_error: 'Unit cost is required' })
    .min(0, 'Unit cost cannot be negative'),
})

export const purchaseSchema = z.object({
  supplierId: z.coerce
    .number({ invalid_type_error: 'Select a supplier' })
    .positive('Select a supplier'),
  invoiceNo: z.string().trim().max(50, 'Max 50 characters').optional().or(z.literal('')),
  purchaseDate: z.string().min(1, 'Purchase date is required'),
  paidAmount: z.coerce
    .number({ invalid_type_error: 'Paid amount must be a number' })
    .min(0, 'Paid amount cannot be negative'),
  notes: z.string().trim().max(255, 'Max 255 characters').optional().or(z.literal('')),
  items: z.array(purchaseItemSchema).min(1, 'Add at least one ingredient'),
})

export function createPurchasePaymentSchema(balanceDue) {
  return z.object({
    additionalAmount: z.coerce
      .number({ invalid_type_error: 'Amount must be a number' })
      .positive('Payment must be greater than 0')
      .max(
        Number(balanceDue ?? 0) + 0.001,
        `Payment cannot exceed balance due (Rs. ${Number(balanceDue ?? 0).toFixed(2)})`
      ),
  })
}
