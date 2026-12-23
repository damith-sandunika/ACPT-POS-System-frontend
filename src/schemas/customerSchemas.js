import { z } from 'zod'

export const customerSchema = z.object({
  name: z.string().trim().min(1, 'Customer name is required').max(100, 'Max 100 characters'),
  phone: z
    .string()
    .trim()
    .regex(/^0\d{9}$/, 'Enter a valid 10-digit Sri Lankan phone number (e.g. 0771234567)'),
  email: z
    .string()
    .trim()
    .email('Enter a valid email address')
    .max(100, 'Max 100 characters')
    .optional()
    .or(z.literal('')),
  address: z.string().trim().max(255, 'Max 255 characters').optional().or(z.literal('')),
  notes: z.string().trim().max(255, 'Max 255 characters').optional().or(z.literal('')),
})
