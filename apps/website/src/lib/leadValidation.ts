import { z } from 'zod';

const requiredText = (label: string, max: number) => z.string().trim().min(1, `${label} is required`).max(max, `${label} is too long`);
export const phoneSchema = z.string().trim().regex(/^\+?[0-9 ()-]{7,22}$/, 'Enter a valid WhatsApp number');
export const emailSchema = z.string().trim().email('Enter a valid email').max(254).or(z.literal(''));

export const contactLeadSchema = z.object({
  parentName: requiredText('Name', 120),
  studentName: z.string().trim().max(120),
  whatsappNumber: phoneSchema,
  email: emailSchema,
  subject: requiredText('Subject', 120),
  goal: requiredText('Message', 2000),
  country: requiredText('Country', 100),
  timezone: requiredText('Timezone', 120),
  whatsappContactConsent: z.boolean().refine((value) => value === true, 'WhatsApp consent is required'),
});

export type ContactLeadValues = z.infer<typeof contactLeadSchema>;
