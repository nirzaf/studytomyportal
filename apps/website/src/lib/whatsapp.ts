export type WhatsAppIntent = 'general_enquiry' | 'subject_on_demand' | 'homeschool' | 'referral';

export type WhatsAppContext = {
  intent?: WhatsAppIntent;
  parentName?: string;
  studentName?: string;
  publicCode?: string;
  subject?: string;
  curriculum?: string;
  grade?: string;
  goal?: string;
  page?: string;
  message?: string;
};

const fallbackNumber = '61461367702';

export const normalizeWhatsAppNumber = (value: string) => value.replace(/[^0-9]/g, '').slice(0, 15);
export const getWhatsAppNumber = () => normalizeWhatsAppNumber(process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || fallbackNumber);

export const buildWhatsAppMessage = ({ intent = 'general_enquiry', ...context }: WhatsAppContext = {}) => {
  const name = context.parentName ? ` I’m ${context.parentName}.` : '';
  if (intent === 'subject_on_demand') return `Hi Studytomy!${name} I’d like to know about Studytomy lessons for ${context.subject || 'a subject'}${context.curriculum ? ` (${context.curriculum})` : ''}.`;
  if (intent === 'homeschool') return `Hi Studytomy!${name} I’d like to know more about home schooling with Studytomy${context.goal ? `: ${context.goal}` : '.'}`;
  if (intent === 'referral') return `Hi Studytomy! I’m contacting you using a referral${context.publicCode ? ` (${context.publicCode})` : ''}.`;
  return `Hi Studytomy!${name} I’d like to learn more about Studytomy${context.subject ? ` for ${context.subject}` : ''}.`;
};

export const buildWhatsAppUrl = (context: WhatsAppContext = {}, number = getWhatsAppNumber()) => {
  const safeNumber = normalizeWhatsAppNumber(number);
  return `https://wa.me/${safeNumber}?text=${encodeURIComponent(context.message || buildWhatsAppMessage(context))}`;
};

export const contextualWhatsAppContext = (pathname = ''): WhatsAppContext => {
  if (pathname.includes('home-school')) return { intent: 'homeschool' };
  if (pathname.includes('subjects')) return { intent: 'subject_on_demand' };
  return { intent: 'general_enquiry' };
};

export const buildContextualWhatsAppUrl = (pathname = '') => buildWhatsAppUrl({ ...contextualWhatsAppContext(pathname), page: pathname });
