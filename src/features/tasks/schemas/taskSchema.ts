
import { z } from 'zod';

export const taskSchema = z.object({
  title: z
    .string()
    .trim()
    .min(2, 'Task title must contain at least 2 characters.')
    .max(150, 'Task title cannot exceed 150 characters.'),

  description: z
    .string()
    .max(2000, 'Description cannot exceed 2000 characters.')
    .optional(),

  status: z.enum([
    'todo',
    'in_progress',
    'in_review',
    'done',
  ]),

  priority: z.enum(['low', 'medium', 'high']),

  dueDate: z.string().optional(),

  assigneeId: z.string().optional(),
  labelIds: z.array(z.string()),
});

export type TaskFormValues = z.infer<typeof taskSchema>;
