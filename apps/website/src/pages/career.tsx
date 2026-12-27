import { useEffect } from 'react';
import { formsEnabled } from '@/lib/api';
import SEOHead from '../components/SEO/SEOHead';
import { CareerForm } from '../components/CareerForm/CareerForm';

const Career = () => {
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <div className="relative">
      <SEOHead
        title="Join Our Team - Tutoring Careers at Studytomy"
        description="Become part of Studytomy's global tutoring team. Join our network of expert educators and make a difference in students' lives worldwide through online tutoring."
        canonicalUrl="/career"
      />
      <section id="why-choose-us" className="mt-12">
        <div className="container mx-auto px-4 max-w-4xl pt-8 pb-16">
          <div className="text-center mb-8">
            <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">Join Our Tutoring Team</h1>
            <p className="text-lg text-gray-600">
              {formsEnabled
                ? 'Fill out the application below to start your journey with Studytomy.'
                : 'Email us with the subjects and grades you teach to ask about current openings.'}
            </p>
          </div>
          {formsEnabled ? <CareerForm /> : (
            <div className="text-center">
              <a href="mailto:info@studytomy.com?subject=Tutoring%20opportunities"
                className="inline-block rounded-lg bg-[#003049] px-6 py-3 font-semibold text-white hover:underline">
                Email info@studytomy.com
              </a>
            </div>
          )}
        </div>
      </section>
    </div>
  );
};

export default Career;
