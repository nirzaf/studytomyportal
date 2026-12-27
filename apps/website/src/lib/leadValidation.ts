import { z } from 'zod';

const requiredText = (label: string, max: number) => z.string().trim().min(1, `${label} is required`).max(max, `${label} is too long`);
export const phoneSchema = z.string().trim().regex(/^\+?[0-9 ()-]{7,22}$/, 'Enter a valid WhatsApp number');
export const emailSchema = z.string().trim().email('Enter a valid email').max(254).or(z.literal(''));

export const trialLeadSchema = z.object({
  parentName: requiredText('Parent or guardian name', 120),
  studentName: requiredText('Student name', 120),
  whatsappNumber: phoneSchema,
  email: emailSchema,
  curriculum: requiredText('Curriculum or board', 120),
  grade: requiredText('Grade', 80),
  subject: requiredText('Subject', 120),
  otherSubject: z.string().trim().max(120),
  goal: requiredText('Learning goal', 2000),
  country: requiredText('Country', 100),
  timezone: requiredText('Timezone', 120),
  preferredDays: z.array(z.string().min(1)).min(1, 'Choose at least one preferred day'),
  preferredTime: requiredText('Preferred time', 120),
  whatsappContactConsent: z.boolean().refine((value) => value === true, 'WhatsApp consent is required'),
}).superRefine((value, ctx) => {
  if (value.subject === 'Other' && !value.otherSubject) ctx.addIssue({ code: 'custom', path: ['otherSubject'], message: 'Tell us the subject' });
});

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

export type TrialLeadValues = z.infer<typeof trialLeadSchema>;
export type ContactLeadValues = z.infer<typeof contactLeadSchema>;
