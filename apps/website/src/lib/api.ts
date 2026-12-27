import { z } from 'zod';
import type { AttributionContext } from './attribution';
import type { ContactLeadValues, TrialLeadValues } from './leadValidation';

export type LeadIntakePayload = (TrialLeadValues | (ContactLeadValues & { preferredDays: string[]; preferredTime: string })) & {
  intent: 'free_trial' | 'general_enquiry' | 'subject_on_demand' | 'homeschool';
  turnstileToken?: string;
  attribution?: AttributionContext;
  otherSubject?: string;
};

export const formsEnabled = process.env.NEXT_PUBLIC_WEBSITE_FORMS === 'true';

const receipt = z.object({ publicCode: z.string().trim().min(1) });
const leadReceipt = receipt.extend({
  whatsappUrl: z.url({ protocol: /^https$/, hostname: /^(wa[.]me|api[.]whatsapp[.]com)$/ }),
  messageText: z.string(),
  reusedExistingLead: z.boolean(),
});
export type LeadIntakeResult = z.infer<typeof leadReceipt>;

export class ApiError extends Error {
  constructor(message = 'We could not complete that request. Please retry or contact us by email.') {
    super(message);
    this.name = 'ApiError';
  }
}

async function postForm<T>(path: string, body: string | FormData, schema: z.ZodType<T>): Promise<T> {
  if (!formsEnabled) throw new ApiError('Online forms are not configured. Please contact us by email.');

  try {
    const response = await fetch(path, {
      method: 'POST',
      mode: 'same-origin',
      credentials: 'omit',
      redirect: 'error',
      ...(typeof body === 'string' && { headers: { 'Content-Type': 'application/json' } }),
      body,
    });
    if (response.ok) {
      const result = z.object({ ok: z.literal(true), data: schema }).safeParse(await response.json());
      if (result.success) return result.data.data;
    }
  } catch {
    // A network error or a static host's HTML fallback is never a receipt.
  }
  throw new ApiError();
}

export const submitLeadIntake = (payload: LeadIntakePayload) =>
  postForm('/api/lead-intake', JSON.stringify({ ...payload, attribution: payload.attribution || {} }), leadReceipt);

export const submitCareerApplication = (form: FormData) =>
  postForm('/api/career-intake', form, receipt);
