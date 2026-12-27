import { useEffect, useState, type ReactNode } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { trialLeadSchema, type TrialLeadValues } from '@/lib/leadValidation';
import { countryOptions, curriculumOptions, gradeOptions, preferredTimeOptions, timezoneOptions as curatedTimezoneOptions, weekdayOptions, subjectOptions } from '@/config/education';
import { submitLeadIntake, type LeadIntakeResult } from '@/lib/api';
import { getAttributionContext } from '@/lib/attribution';
import { buildWhatsAppMessage } from '@/lib/whatsapp';
import { trackButtonClick, trackFormSubmission } from '@/lib/trackingEvents';
import { browserTimezoneOptions, detectedTimeZone } from '@/lib/timezones';
import TurnstileWidget, { isTurnstileConfigured, isTurnstileRequired } from '@/components/common/TurnstileWidget';

const inputClass = 'mt-1 block w-full rounded-md border border-gray-300 px-3 py-2.5 text-gray-900 shadow-sm focus:border-orange-500 focus:outline-none focus:ring-2 focus:ring-orange-200';

export default function TrialLeadForm() {
  const [turnstileToken, setTurnstileToken] = useState('');
  const [result, setResult] = useState<LeadIntakeResult | null>(null);
  const [errorMessage, setErrorMessage] = useState('');
  const [copied, setCopied] = useState(false);
  const [turnstileResetKey, setTurnstileResetKey] = useState(0);
  const [timezones, setTimezones] = useState(curatedTimezoneOptions);
  const [detectedTimezone, setDetectedTimezone] = useState('');
  const { register, handleSubmit, setValue, control, formState: { errors, isSubmitting } } = useForm<TrialLeadValues>({
    resolver: zodResolver(trialLeadSchema),
    defaultValues: { parentName: '', studentName: '', whatsappNumber: '', email: '', curriculum: '', grade: '', subject: '', otherSubject: '', goal: '', country: 'Australia', timezone: '', preferredDays: [], preferredTime: 'Flexible', whatsappContactConsent: false },
  });
  const subject = useWatch({ control, name: 'subject' });

  useEffect(() => {
    const timer = window.setTimeout(() => {
      const timezone = detectedTimeZone();
      setTimezones(browserTimezoneOptions());
      setDetectedTimezone(timezone);
      if (timezone) setValue('timezone', timezone);
    }, 0);
    return () => window.clearTimeout(timer);
  }, [setValue]);

  const openWhatsApp = (data: LeadIntakeResult) => {
    window.open(data.whatsappUrl, '_blank', 'noopener,noreferrer');
  };

  const onSubmit = async (values: TrialLeadValues) => {
    setErrorMessage(''); setResult(null); setCopied(false); trackButtonClick('trial_lead_submit');
    try {
      const data = await submitLeadIntake({ ...values, intent: 'free_trial', turnstileToken, attribution: getAttributionContext() });
      setResult(data); trackFormSubmission('free_trial', true); setTurnstileResetKey((value) => value + 1); openWhatsApp(data);
    } catch (error) {
      trackFormSubmission('free_trial', false); setErrorMessage(error instanceof Error ? error.message : 'We could not save your request. Please retry.'); setTurnstileResetKey((value) => value + 1);
    }
  };

  const copyMessage = async () => {
    if (!result) return;
    const message = result.messageText || buildWhatsAppMessage({ intent: 'free_trial', publicCode: result.publicCode });
    await navigator.clipboard?.writeText(message); setCopied(true);
  };

  return <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
    <div className="grid gap-5 sm:grid-cols-2">
      <Field label="Parent or guardian name" error={errors.parentName?.message}><input {...register('parentName')} className={inputClass} autoComplete="name" aria-invalid={!!errors.parentName} /></Field>
      <Field label="Student name" error={errors.studentName?.message}><input {...register('studentName')} className={inputClass} autoComplete="off" aria-invalid={!!errors.studentName} /></Field>
    </div>
    <div className="grid gap-5 sm:grid-cols-2">
      <Field label="WhatsApp number" hint="Include country code if possible" error={errors.whatsappNumber?.message}><input {...register('whatsappNumber')} className={inputClass} inputMode="tel" autoComplete="tel" placeholder="+61 ..." aria-invalid={!!errors.whatsappNumber} /></Field>
      <Field label="Email (optional)" error={errors.email?.message}><input {...register('email')} type="email" className={inputClass} autoComplete="email" aria-invalid={!!errors.email} /></Field>
    </div>
    <div className="grid gap-5 sm:grid-cols-2">
      <SelectField label="Curriculum or board" options={curriculumOptions} register={register('curriculum')} error={errors.curriculum?.message} />
      <SelectField label="Grade" options={gradeOptions.map((value) => ({ value, label: value }))} register={register('grade')} error={errors.grade?.message} />
    </div>
    <div className="grid gap-5 sm:grid-cols-2">
      <SelectField label="Subject" options={subjectOptions.map((value) => ({ value, label: value }))} register={register('subject')} error={errors.subject?.message} />
      {subject === 'Other' ? <Field label="Other subject" error={errors.otherSubject?.message}><input {...register('otherSubject')} className={inputClass} /></Field> : <div />}
    </div>
    <Field label="What would you like help with?" error={errors.goal?.message}><textarea {...register('goal')} rows={3} className={inputClass} placeholder="Tell us about the student’s goals or topics." /></Field>
    <div className="grid gap-5 sm:grid-cols-2">
      <SelectField label="Country" options={countryOptions.map((value) => ({ value, label: value }))} register={register('country')} error={errors.country?.message} />
      <SelectField id="timezone" label="Timezone" hint={detectedTimezone ? `Detected timezone: ${detectedTimezone}` : undefined} options={timezones.map((value) => ({ value, label: value }))} register={register('timezone')} error={errors.timezone?.message} placeholder="Choose your timezone" />
    </div>
    <fieldset><legend className="text-sm font-medium text-gray-700">Preferred days</legend><div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-4">{weekdayOptions.map((day) => <label key={day.value} className="flex items-center gap-2 text-sm text-gray-700"><input type="checkbox" value={day.value} {...register('preferredDays')} className="h-4 w-4 rounded border-gray-300 text-orange-600 focus:ring-orange-500" />{day.label}</label>)}</div>{errors.preferredDays && <FormError>{errors.preferredDays.message}</FormError>}</fieldset>
    <SelectField label="Preferred time" options={preferredTimeOptions.map((value) => ({ value, label: value }))} register={register('preferredTime')} error={errors.preferredTime?.message} />
    <TurnstileWidget action="lead_intake" onToken={setTurnstileToken} resetKey={turnstileResetKey} />
    <label className="flex items-start gap-3 text-sm text-gray-700"><input type="checkbox" {...register('whatsappContactConsent')} className="mt-1 h-4 w-4 rounded border-gray-300 text-orange-600 focus:ring-orange-500" /> <span>I agree that StudyToMy may contact me on WhatsApp about this enquiry. <span className="text-red-600">Required</span></span></label>
    {errors.whatsappContactConsent && <FormError>{errors.whatsappContactConsent.message}</FormError>}
    <button type="submit" disabled={isSubmitting || (isTurnstileConfigured && !turnstileToken) || (isTurnstileRequired && !isTurnstileConfigured)} className="w-full rounded-md bg-orange-600 px-4 py-3 font-semibold text-white transition hover:bg-orange-700 disabled:cursor-wait disabled:opacity-60">{isSubmitting ? 'Saving your request…' : 'Continue to WhatsApp'}</button>
    {errorMessage && <div role="alert" className="rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-700">{errorMessage}</div>}
    {result && <div role="status" className="space-y-3 rounded-md border border-green-200 bg-green-50 p-4 text-sm text-green-800"><p className="font-semibold">Your request is saved. Reference: {result.publicCode}</p><p>WhatsApp should open with your details ready. Please press Send there; StudyToMy has not sent a message automatically.</p><div className="flex flex-wrap gap-2"><button type="button" onClick={() => openWhatsApp(result)} className="rounded bg-green-700 px-3 py-2 font-medium text-white">Open WhatsApp again</button><button type="button" onClick={copyMessage} className="rounded border border-green-700 px-3 py-2 font-medium text-green-800">{copied ? 'Copied' : 'Copy message'}</button></div></div>}
  </form>;
}

function Field({ label, error, hint, children }: { label: string; error?: string; hint?: string; children: ReactNode }) { return <div><label className="block text-sm font-medium text-gray-700">{label}</label>{hint && <p className="text-xs text-gray-500">{hint}</p>}{children}{error && <FormError>{error}</FormError>}</div>; }
function SelectField({ id, label, hint, options, register, error, placeholder }: { id?: string; label: string; hint?: string; options: Array<{ value: string; label: string }>; register: ReturnType<typeof useForm<TrialLeadValues>>['register'] extends (...args: any[]) => infer R ? R : never; error?: string; placeholder?: string }) { return <Field label={label} hint={hint} error={error}><select id={id} {...register} className={inputClass} defaultValue=""><option value="" disabled>{placeholder || `Choose ${label.toLowerCase()}`}</option>{options.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}</select></Field>; }
function FormError({ children }: { children?: ReactNode }) { return <p className="mt-1 text-xs text-red-600" role="alert">{children}</p>; }
