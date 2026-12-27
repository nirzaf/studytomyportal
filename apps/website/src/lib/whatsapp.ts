export type WhatsAppIntent = 'free_trial' | 'general_enquiry' | 'subject_on_demand' | 'homeschool' | 'referral';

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
  if (intent === 'free_trial') {
    const details = [context.studentName, context.subject, context.curriculum, context.grade].filter(Boolean).join(' · ');
    return `Hi StudyToMy!${name} I’d like to arrange a free trial${details ? ` for ${details}` : ''}.${context.publicCode ? ` My reference is ${context.publicCode}.` : ''}`;
  }
  if (intent === 'subject_on_demand') return `Hi StudyToMy!${name} I’d like help with ${context.subject || 'a subject'}${context.curriculum ? ` (${context.curriculum})` : ''}.`;
  if (intent === 'homeschool') return `Hi StudyToMy!${name} I’m interested in flexible home-school tutoring${context.goal ? `: ${context.goal}` : '.'}`;
  if (intent === 'referral') return `Hi StudyToMy! I’m contacting you using a referral${context.publicCode ? ` (${context.publicCode})` : ''}.`;
  return `Hi StudyToMy!${name} I’d like to learn more about tutoring${context.subject ? ` for ${context.subject}` : ''}.`;
};

export const buildWhatsAppUrl = (context: WhatsAppContext = {}, number = getWhatsAppNumber()) => {
  const safeNumber = normalizeWhatsAppNumber(number);
  return `https://wa.me/${safeNumber}?text=${encodeURIComponent(context.message || buildWhatsAppMessage(context))}`;
};

export const contextualWhatsAppContext = (pathname = ''): WhatsAppContext => {
  if (pathname.includes('exam-boards')) return { intent: 'free_trial', curriculum: 'your exam board' };
  if (pathname.includes('home-school')) return { intent: 'homeschool' };
  if (pathname.includes('subjects')) return { intent: 'subject_on_demand' };
  if (pathname.includes('book-trial')) return { intent: 'free_trial' };
  return { intent: 'general_enquiry' };
};

export const buildContextualWhatsAppUrl = (pathname = '') => buildWhatsAppUrl({ ...contextualWhatsAppContext(pathname), page: pathname });
