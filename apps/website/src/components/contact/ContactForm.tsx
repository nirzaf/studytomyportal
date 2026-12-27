import { useEffect, useState, type ReactNode } from 'react';
import { motion } from 'framer-motion';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { contactLeadSchema, type ContactLeadValues } from '@/lib/leadValidation';
import { countryOptions, timezoneOptions as curatedTimezoneOptions } from '@/config/education';
import { submitLeadIntake, type LeadIntakeResult } from '@/lib/api';
import { getAttributionContext } from '@/lib/attribution';
import { trackFormSubmission, trackButtonClick } from '@/lib/trackingEvents';
import { buildWhatsAppMessage } from '@/lib/whatsapp';
import { browserTimezoneOptions, detectedTimeZone } from '@/lib/timezones';
import TurnstileWidget, { isTurnstileConfigured, isTurnstileRequired } from '@/components/common/TurnstileWidget';

const inputClass = 'mt-1 block w-full rounded-md border border-gray-300 px-3 py-2.5 shadow-sm transition-colors focus:border-orange-500 focus:outline-none focus:ring-2 focus:ring-orange-200';

const ContactForm = () => {
  const [result, setResult] = useState<LeadIntakeResult | null>(null);
  const [errorMessage, setErrorMessage] = useState('');
  const [turnstileToken, setTurnstileToken] = useState('');
  const [turnstileResetKey, setTurnstileResetKey] = useState(0);
  const [timezones, setTimezones] = useState(curatedTimezoneOptions);
  const [detectedTimezone, setDetectedTimezone] = useState('');
  const { register, handleSubmit, setValue, formState: { errors, isSubmitting } } = useForm<ContactLeadValues>({
    resolver: zodResolver(contactLeadSchema),
    defaultValues: { parentName: '', studentName: '', whatsappNumber: '', email: '', subject: '', goal: '', country: 'Australia', timezone: '', whatsappContactConsent: false },
  });

  useEffect(() => {
    const timer = window.setTimeout(() => {
      const detected = detectedTimeZone();
      setTimezones(browserTimezoneOptions());
      setDetectedTimezone(detected);
      if (detected) setValue('timezone', detected);
    }, 0);
    return () => window.clearTimeout(timer);
  }, [setValue]);

  const onSubmit = async (values: ContactLeadValues) => {
    setErrorMessage(''); setResult(null); trackButtonClick('contact_form_submit');
    try {
      const data = await submitLeadIntake({ ...values, intent: 'general_enquiry', preferredDays: [], preferredTime: '', turnstileToken, attribution: getAttributionContext() });
      setResult(data); trackFormSubmission('contact', true); setTurnstileResetKey((value) => value + 1);
      window.open(data.whatsappUrl, '_blank', 'noopener,noreferrer');
    } catch (error) {
      trackFormSubmission('contact', false);
      setErrorMessage(error instanceof Error ? error.message : 'We could not save your message. Please retry.');
      setTurnstileResetKey((value) => value + 1);
    }
  };

  const copyMessage = async () => {
    if (result) await navigator.clipboard?.writeText(result.messageText || buildWhatsAppMessage({ intent: 'general_enquiry', publicCode: result.publicCode }));
  };
  const securityBlocked = (isTurnstileConfigured && !turnstileToken) || (isTurnstileRequired && !isTurnstileConfigured);

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }} className="mx-auto max-w-3xl rounded-lg bg-white p-8 shadow-lg">
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6" noValidate>
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <Field id="contact-name" label="Name" error={errors.parentName?.message}><input id="contact-name" type="text" {...register('parentName')} className={inputClass} placeholder="Your name" aria-invalid={!!errors.parentName} /></Field>
          <Field id="contact-email" label="Email (optional)" error={errors.email?.message}><input id="contact-email" type="email" {...register('email')} className={inputClass} placeholder="your@email.com" aria-invalid={!!errors.email} /></Field>
        </div>
        <Field id="contact-whatsapp" label="WhatsApp number" error={errors.whatsappNumber?.message}><input id="contact-whatsapp" {...register('whatsappNumber')} type="tel" placeholder="WhatsApp number (with country code)" className={inputClass} aria-invalid={!!errors.whatsappNumber} /></Field>
        <Field id="contact-subject" label="Subject" error={errors.subject?.message}><input id="contact-subject" type="text" {...register('subject')} className={inputClass} placeholder="What is this about?" aria-invalid={!!errors.subject} /></Field>
        <Field id="contact-message" label="Message" error={errors.goal?.message}><textarea id="contact-message" rows={4} {...register('goal')} className={inputClass} placeholder="Your message..." aria-invalid={!!errors.goal} /></Field>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field id="contact-country" label="Country" error={errors.country?.message}><select id="contact-country" {...register('country')} className={inputClass} aria-invalid={!!errors.country}><option value="">Choose country</option>{countryOptions.map((country) => <option key={country}>{country}</option>)}</select></Field>
          <Field id="contact-timezone" label="Timezone" error={errors.timezone?.message} hint={detectedTimezone ? `Detected timezone: ${detectedTimezone}` : undefined}><select id="contact-timezone" {...register('timezone')} className={inputClass} aria-invalid={!!errors.timezone}><option value="">Choose timezone</option>{timezones.map((timezone) => <option key={timezone}>{timezone}</option>)}</select></Field>
        </div>
        <TurnstileWidget action="lead_intake" onToken={setTurnstileToken} resetKey={turnstileResetKey} />
        <div><label className="flex items-start gap-2 text-sm text-gray-700"><input type="checkbox" {...register('whatsappContactConsent')} className="mt-1" aria-invalid={!!errors.whatsappContactConsent} /><span>I agree that StudyToMy may contact me on WhatsApp about this enquiry.</span></label>{errors.whatsappContactConsent && <FormError>{errors.whatsappContactConsent.message}</FormError>}</div>
        <motion.button type="submit" disabled={isSubmitting || securityBlocked} whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} className="flex w-full justify-center rounded-md border border-transparent bg-orange-600 px-4 py-3 text-sm font-medium text-white shadow-sm transition-colors hover:bg-orange-700 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60">{isSubmitting ? 'Saving…' : 'Continue to WhatsApp'}</motion.button>
      </form>
      {errorMessage && <p role="alert" className="mt-4 rounded border border-red-200 bg-red-50 p-3 text-sm text-red-700">{errorMessage}</p>}
      {result && <div role="status" className="mt-4 rounded border border-green-200 bg-green-50 p-4 text-sm text-green-800"><p className="font-semibold">Saved with reference {result.publicCode}.</p><p>WhatsApp should open with a message ready. Please press Send there; StudyToMy has not sent it automatically.</p><button type="button" onClick={() => window.open(result.whatsappUrl, '_blank', 'noopener,noreferrer')} className="mt-2 mr-2 rounded bg-green-700 px-3 py-2 text-white">Open WhatsApp</button><button type="button" onClick={copyMessage} className="mt-2 rounded border border-green-700 px-3 py-2">Copy message</button></div>}
    </motion.div>
  );
};

function Field({ id, label, hint, error, children }: { id: string; label: string; hint?: string; error?: string; children: ReactNode }) {
  return <div><label htmlFor={id} className="block text-sm font-medium text-gray-700">{label}</label>{hint && <p className="mt-1 text-xs text-gray-500">{hint}</p>}{children}{error && <FormError>{error}</FormError>}</div>;
}

function FormError({ children }: { children?: ReactNode }) { return <p className="mt-1 text-xs text-red-600" role="alert">{children}</p>; }

export default ContactForm;
