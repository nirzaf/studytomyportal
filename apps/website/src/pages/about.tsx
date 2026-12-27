import HeroSection from '@/components/about/HeroSection';
import MissionVision from '@/components/about/MissionVision';
import KeyFeatures from '@/components/about/KeyFeatures';
import Statistics from '@/components/about/Statistics';
import CTA from '@/components/about/CTA';
import SEOHead from '@/components/SEO/SEOHead';
import SchemaMarkup from '@/components/SEO/SchemaMarkup';

export default function About() {
  return (
    <>
      <SEOHead
        title="About Studytomy - Our Mission & Vision | AI-Assisted Learning"
        description="Learn about Studytomy's mission to make good education accessible through self-paced lessons, practice and AI-assisted learning."
        canonicalUrl="/about"
      />
      <SchemaMarkup
        type="WebPage"
        data={{
          name: 'About Studytomy',
          description: 'Learn about our mission to make good education accessible through AI-assisted learning',
          url: 'https://studytomy.com/about'
        }}
      />
      <main className="bg-white overflow-hidden">
        <HeroSection />
        <Statistics />
        <MissionVision />
        <KeyFeatures />
        <CTA />
      </main>
    </>
  );
}
