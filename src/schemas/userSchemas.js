import { z } from 'zod'
import { ROLES } from '@/lib/constants'

const roleEnum = z.enum([ROLES.ADMIN, ROLES.CASHIER], {
  required_error: 'Role is required',
})

export const userCreateSchema = z.object({
  fullName: z.string().trim().min(1, 'Full name is required').max(100, 'Max 100 characters'),
  username: z
    .string()
    .trim()
    .min(3, 'Username must be at least 3 characters')
    .max(50, 'Max 50 characters')
    .regex(/^[a-zA-Z0-9._-]+$/, 'Only letters, numbers, dots, underscores, and hyphens'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  role: roleEnum,
})

export const userUpdateSchema = z.object({
  fullName: z.string().trim().min(1, 'Full name is required').max(100, 'Max 100 characters'),
  role: roleEnum,
})

export const resetPasswordSchema = z
  .object({
    newPassword: z.string().min(6, 'Password must be at least 6 characters'),
    confirmPassword: z.string().min(1, 'Please confirm the new password'),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  })
