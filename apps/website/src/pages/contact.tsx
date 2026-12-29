import { motion } from 'framer-motion';
import { getWhatsAppNumber } from '@/lib/whatsapp';
import { formsEnabled } from '@/lib/api';
import ContactHeader from '../components/contact/ContactHeader';
import ContactInfo from '../components/contact/ContactInfo';
import ContactForm from '../components/contact/ContactForm';
import GoogleMap from '../components/contact/GoogleMap';
import { EducationalBackground } from '../components/animations/EducationalAnimations';
import SEOHead from '../components/SEO/SEOHead';
import SchemaMarkup from '../components/SEO/SchemaMarkup';

const Contact = () => {
  const telephone = `+${getWhatsAppNumber()}`;
  return (
    <EducationalBackground variant="minimal" intensity="low">
      <SEOHead
        title="Contact Studytomy | Course and plan enquiries"
        description="Contact Studytomy by phone, email or WhatsApp for help with subjects, plans and course access."
        canonicalUrl="/contact"
      />
      <SchemaMarkup
        type="Organization"
        data={{
          name: 'Studytomy',
          description: 'AI-assisted online learning for school students',
          url: 'https://studytomy.com',
          telephone,
          email: 'info@studytomy.com',
          address: {
            '@type': 'PostalAddress',
            addressCountry: 'Australia'
          },
          contactPoint: {
            '@type': 'ContactPoint',
            telephone,
            contactType: 'customer service',
            email: 'info@studytomy.com',
            availableLanguage: ['English']
          }
        }}
      />
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.5 }}
        className="container mx-auto px-4 py-16"
      >
        <ContactHeader />
        <ContactInfo />
        {formsEnabled && <ContactForm />}
        <GoogleMap />
      </motion.div>
    </EducationalBackground>
  );
};

export default Contact;
