import { getSupabaseClient } from './supabaseClient';
import type { AttributionContext } from './attribution';
import type { ContactLeadValues, TrialLeadValues } from './leadValidation';

export type LeadIntakePayload = (TrialLeadValues | (ContactLeadValues & { preferredDays: string[]; preferredTime: string })) & {
  intent: 'free_trial' | 'general_enquiry' | 'subject_on_demand' | 'homeschool';
  turnstileToken?: string;
  attribution?: AttributionContext;
  otherSubject?: string;
};

export type LeadIntakeResult = {
  publicCode: string;
  whatsappUrl: string;
  messageText: string;
  reusedExistingLead: boolean;
};

export class ApiError extends Error {
  requestId?: string;
  constructor(message: string, requestId?: string) { super(message); this.name = 'ApiError'; this.requestId = requestId; }
}

type FunctionEnvelope<T> = { ok?: boolean; data?: T; error?: { message?: string }; requestId?: string };

const functionErrorMessage = async (error: unknown) => {
  const context = (error as { context?: unknown })?.context;
  if (context instanceof Response) {
    try {
      const envelope = await context.json() as FunctionEnvelope<unknown>;
      if (envelope?.error?.message) return { message: envelope.error.message, requestId: envelope.requestId };
    } catch {
      // Fall back to the safe generic message below.
    }
  }
  return { message: 'We could not complete that request. Please retry or contact us on WhatsApp.' };
};

async function invoke<T>(name: string, body: unknown): Promise<T> {
  const supabase = getSupabaseClient();
  if (!supabase) throw new ApiError('The service is not configured yet. Please use WhatsApp to contact us.');
  const { data, error } = await supabase.functions.invoke(name, { body: body as Record<string, unknown> | FormData });
  if (error) {
    const details = await functionErrorMessage(error);
    throw new ApiError(details.message, details.requestId);
  }
  const envelope = data as FunctionEnvelope<T>;
  if (!envelope?.ok) throw new ApiError(envelope?.error?.message || 'The request could not be completed.', envelope?.requestId);
  return envelope.data as T;
}

export const invokeEdgeFunction = <T>(name: string, body: unknown) => invoke<T>(name, body);
export const invokeEdgeFunctionFormData = <T>(name: string, body: FormData) => invoke<T>(name, body);

export const submitLeadIntake = (payload: LeadIntakePayload) => invokeEdgeFunction<LeadIntakeResult>('lead-intake', {
  ...payload,
  attribution: payload.attribution || {},
});
