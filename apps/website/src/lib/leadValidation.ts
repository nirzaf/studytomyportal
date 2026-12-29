import { z } from 'zod';

const requiredText = (label: string, max: number) => z.string().trim().min(1, `${label} is required.`).max(max, `${label} must be ${max} characters or fewer.`);
export const phoneSchema = z.string().trim().regex(/^\+?[0-9 ()-]{7,22}$/, 'Enter your WhatsApp number, including the country code.')
  .refine(value => value.replace(/\D/g, '').length >= 7, 'Enter at least 7 digits, including the country code.');
export const emailSchema = z.string().trim().email('Enter a valid email address.').max(254, 'Your email address must be 254 characters or fewer.').or(z.literal(''));

export const contactLeadSchema = z.object({
  parentName: requiredText('Name', 120),
  studentName: z.string().trim().max(120),
  whatsappNumber: phoneSchema,
  email: emailSchema,
  subject: requiredText('Subject', 120),
  goal: requiredText('Message', 2000),
  country: requiredText('Country', 100),
  timezone: requiredText('Time zone', 120),
  whatsappContactConsent: z.boolean().refine((value) => value === true, 'To continue, agree to be contacted on WhatsApp.'),
});

export type ContactLeadValues = z.infer<typeof contactLeadSchema>;
