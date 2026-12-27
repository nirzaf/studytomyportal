import { useRouter } from 'next/router';
import { MessageCircleMore } from 'lucide-react';
import { buildContextualWhatsAppUrl } from '@/lib/whatsapp';
import { track } from '@/lib/marketingAnalytics';

export default function WhatsAppButton() {
  const router = useRouter();
  return (
    <aside aria-label="Contact">
      <a
        href={buildContextualWhatsAppUrl(router.pathname)}
        className="floating-chat"
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Contact us on WhatsApp"
        title="Contact us on WhatsApp"
        onClick={() => track('contact_click', 'whatsapp')}
      >
        <MessageCircleMore size={26} />
      </a>
    </aside>
  );
}
