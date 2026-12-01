import { z } from 'zod';
import { STATUSES } from '../../types';

export const contactSchema = z.object({
  name: z.string().trim().min(1, 'Укажите ФИО'),
  company: z.string().trim().min(1, 'Укажите компанию'),
  email: z
    .string()
    .trim()
    .refine(
      (v) => !v || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v),
      'Введите корректный email'
    ),
  status: z.enum(STATUSES),
});
