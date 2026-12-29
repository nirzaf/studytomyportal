import SEOHead from '@/components/SEO/SEOHead';
import ConsentForm from '@/components/ConsentForm';

const ConsentPreferencesPage = () => {
  return (
    <div className="max-w-6xl mx-auto px-4 py-16">
      <SEOHead
        title="Cookie preferences | Studytomy"
        description="Choose your analytics, functional and marketing preferences for the Studytomy website in this browser."
        canonicalUrl="/consent-preferences"
      />
      <ConsentForm />
    </div>
  );
};

export default ConsentPreferencesPage;
