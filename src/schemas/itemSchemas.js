import { z } from 'zod'

export const recipeItemSchema = z.object({
  ingredientId: z.coerce
    .number({ invalid_type_error: 'Select an ingredient' })
    .positive('Select an ingredient'),
  quantity: z.coerce
    .number({ invalid_type_error: 'Quantity is required' })
    .positive('Quantity must be greater than 0'),
})

export const itemSchema = z.object({
  code: z.string().trim().min(1, 'Item code is required').max(20, 'Max 20 characters'),
  name: z.string().trim().min(1, 'Item name is required').max(100, 'Max 100 characters'),
  categoryId: z.coerce
    .number({ invalid_type_error: 'Category is required' })
    .positive('Category is required'),
  sellingPrice: z.coerce
    .number({ invalid_type_error: 'Selling price is required' })
    .positive('Selling price must be greater than 0'),
  costPrice: z.coerce
    .number({ invalid_type_error: 'Cost price is required' })
    .min(0, 'Cost price must be 0 or greater'),
  imageUrl: z
    .string()
    .trim()
    .max(255, 'Max 255 characters')
    .optional()
    .or(z.literal('')),
  active: z.boolean().default(true),
  recipe: z.array(recipeItemSchema).default([]),
})
