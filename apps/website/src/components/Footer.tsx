import Link from 'next/link';
import { Brand } from './Navbar';
import { Enquiry, PortalLink } from './marketing/Links';
import { buildWhatsAppUrl } from '@/lib/whatsapp';
import { track } from '@/lib/marketingAnalytics';

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="wrap">
        <div className="foot-columns">
          <div>
            <Brand />
            <a href="mailto:info@studytomy.com">info@studytomy.com</a>
          </div>
          <div>
            <strong>Platform</strong>
            <PortalLink at="footer">Studytomy Portal</PortalLink>
            <PortalLink at="footer" to="courses">
              Course catalogue
            </PortalLink>
            <PortalLink at="footer" to="login">
              Sign in
            </PortalLink>
          </div>
          <div>
            <strong>Learning</strong>
            <Link prefetch={false} href="/#subjects">
              Subjects
            </Link>
            <Link prefetch={false} href="/#curriculums">
              Curriculums
            </Link>
            <Link prefetch={false} href="/#tutoring">
              Online tutoring
            </Link>
            <Enquiry trial at="footer">
              Free trial
            </Enquiry>
          </div>
          <div>
            <strong>Company</strong>
            <Link prefetch={false} href="/about/">
              About us
            </Link>
            <Link prefetch={false} href="/career/">
              Careers
            </Link>
            <Link prefetch={false} href="/home-school/">
              Home schooling
            </Link>
          </div>
          <div>
            <strong>Support</strong>
            <Enquiry at="footer">Contact us</Enquiry>
            <Link prefetch={false} href="/#faq">
              FAQs
            </Link>
            <a href={buildWhatsAppUrl()} onClick={() => track('contact_click', 'footer')}>
              WhatsApp
            </a>
            <Link prefetch={false} href="/consent-preferences/">
              Cookie preferences
            </Link>
          </div>
        </div>
        <div className="legal">
          <Link prefetch={false} href="/terms/">
            Terms of service
          </Link>
          <Link prefetch={false} href="/terms/#privacy-policy">
            Privacy policy
          </Link>
          <a href="https://quadrate.lk">Powered by Quadrate Tech Solutions</a>
        </div>
      </div>
    </footer>
  );
}
