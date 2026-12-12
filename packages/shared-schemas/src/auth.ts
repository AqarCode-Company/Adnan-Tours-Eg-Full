import { z } from 'zod';

export const loginSchema = z.object({
  email: z.string().trim().email('validation.emailInvalid').max(256),
  password: z.string().min(8, 'validation.passwordMin').max(128),
});

export const forgotPasswordSchema = z.object({
  email: z.string().trim().email('validation.emailInvalid').max(256),
});

export const resetPasswordSchema = z.object({
  email: z.string().trim().email('validation.emailInvalid'),
  token: z.string().min(10, 'validation.tokenRequired'),
  newPassword: z
    .string()
    .min(12, 'validation.passwordMin')
    .regex(/[A-Z]/, 'validation.passwordUppercase')
    .regex(/[0-9]/, 'validation.passwordNumber'),
});

export type LoginFormValues = z.infer<typeof loginSchema>;
export type ForgotPasswordValues = z.infer<typeof forgotPasswordSchema>;
export type ResetPasswordValues = z.infer<typeof resetPasswordSchema>;
