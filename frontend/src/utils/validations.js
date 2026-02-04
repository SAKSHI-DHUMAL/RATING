import { z } from 'zod'

export const signupSchema = z.object({
  name: z
    .string()
    .min(10, 'Name must be at least 10 characters')
    .max(30, 'Name must not exceed 30 characters'),
  email: z.string().email('Invalid email format'),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .max(16, 'Password must not exceed 16 characters')
    .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
    .regex(
      /[!@#$%^&*(),.?":{}|<>]/,
      'Password must contain at least one special character'
    ),
  address: z.string().max(20, 'Address must not exceed 20 characters').optional(),
})

export const loginSchema = z.object({
  email: z.string().email('Invalid email format'),
  password: z.string().min(1, 'Password is required'),
})

export const updatePasswordSchema = z.object({
  currentPassword: z.string().min(1, 'Current password is required'),
  newPassword: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .max(16, 'Password must not exceed 16 characters')
    .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
    .regex(
      /[!@#$%^&*(),.?":{}|<>]/,
      'Password must contain at least one special character'
    ),
})

export const createUserSchema = z.object({
  name: z
    .string()
    .min(6, 'Name must be at least 20 characters')
    .max(30, 'Name must not exceed 60 characters'),
  email: z.string().email('Invalid email format'),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .max(16, 'Password must not exceed 16 characters')
    .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
    .regex(
      /[!@#$%^&*(),.?":{}|<>]/,
      'Password must contain at least one special character'
    ),
  address: z.string().max(20, 'Address must not exceed 20 characters').optional(),
  role: z.enum(['normal_user', 'store_owner', 'system_administrator']),
})

export const createStoreSchema = z.object({
  name: z.string().min(1, 'Store name is required'),
  email: z.string().email('Invalid email format'),
  address: z.string().max(20, 'Address must not exceed 20 characters').optional().or(z.literal('')),
  owner_id: z.union([z.string(), z.number()]).optional().or(z.literal('')),
})
