import { z } from 'zod'
import { ADJUSTMENT_TYPES, UNITS } from '@/lib/constants'

const baseIngredientFields = {
  name: z.string().trim().min(1, 'Ingredient name is required').max(100, 'Max 100 characters'),
  unit: z.enum(UNITS, { required_error: 'Unit is required' }),
  reorderLevel: z.coerce
    .number({ invalid_type_error: 'Reorder level is required' })
    .min(0, 'Must be 0 or greater'),
  unitCost: z.coerce
    .number({ invalid_type_error: 'Unit cost is required' })
    .min(0, 'Must be 0 or greater'),
  active: z.boolean().default(true),
}

export const ingredientCreateSchema = z.object({
  ...baseIngredientFields,
  currentStock: z.coerce
    .number({ invalid_type_error: 'Opening stock is required' })
    .min(0, 'Must be 0 or greater'),
})

export const ingredientUpdateSchema = z.object(baseIngredientFields)

export const stockAdjustmentSchema = z
  .object({
    type: z.enum(ADJUSTMENT_TYPES, { required_error: 'Adjustment type is required' }),
    quantity: z.coerce
      .number({ invalid_type_error: 'Quantity is required' })
      .min(0, 'Must be 0 or greater'),
    note: z.string().trim().min(1, 'Note is required').max(255, 'Max 255 characters'),
  })
  .refine(
    (data) => (data.type === 'CORRECTION' ? data.quantity >= 0 : data.quantity > 0),
    {
      message: 'Quantity must be greater than 0 for Purchase or Wastage',
      path: ['quantity'],
    }
  )
