import HeroSection from '@/components/about/HeroSection';
import MissionVision from '@/components/about/MissionVision';
import Objectives from '@/components/about/Objectives';
import CTA from '@/components/about/CTA';
import SEOHead from '@/components/SEO/SEOHead';
import SchemaMarkup from '@/components/SEO/SchemaMarkup';
import { about } from '@/content/about';

export default function About() {
  return (
    <>
      <SEOHead title={about.title} description={about.description} canonicalUrl="/about" />
      <SchemaMarkup
        type="WebPage"
        data={{
          name: 'About Studytomy',
          description: about.description,
          url: 'https://studytomy.com/about/'
        }}
      />
      <main className="bg-white overflow-hidden">
        <HeroSection />
        <MissionVision />
        <Objectives />
        <CTA />
      </main>
    </>
  );
}
