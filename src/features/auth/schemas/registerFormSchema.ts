import { z } from 'zod';

export const registerFormSchema = z.object({
    fullName: z.string().trim().min(1, 'Full name is required').min(3, 'Name must contain at least 3 characters'),
    email: z.string().trim().min(1, 'Email is required').email('Enter a valid email'),
    organizationName: z.string().trim().min(1, 'Organization name is required').min(2, 'Organization name is too short'),
    password: z.string().min(8, 'Password must contain at least 8 characters'),
    confirmPassword: z.string().min(1, 'Please confirm your password')
}).refine(
    data => data.password === data.confirmPassword,
    {
        message: 'Passwords do not match',
        path: ['confirmPassword']
    }
);

export type RegisterFormValues = z.infer<typeof registerFormSchema>;