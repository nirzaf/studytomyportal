import type { AppProps } from 'next/app';
import Head from 'next/head';
import { useRouter } from 'next/router';
import { useEffect } from 'react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import WhatsAppButton from '@/components/WhatsAppButton';
import dynamic from 'next/dynamic';
const Tomy = dynamic(() => import('../components/guide/HostTomy'), { ssr: false });
const CookieConsent = dynamic(() => import('@/components/common/CookieConsent'), { ssr: false });
import { trackPageView } from '@/lib/trackingEvents';
import { initPerformanceMonitoring } from '@/lib/performance';
import { captureAttribution } from '@/lib/attribution';
import { inter, pacifico } from '@/lib/fonts';
import '@/styles/index.css';
import '@studytomy/tomy/styles.css';
import 'slick-carousel/slick/slick.css';
import 'slick-carousel/slick/slick-theme.css';
import '@/styles/subjects/all-icons.css';
import '@/styles/testimonials.css';
import '@/styles/WhyUs.css';
import '@/styles/marketing.css';

const PageTracker = () => {
  const router = useRouter();

  useEffect(() => {
    captureAttribution(router.asPath);
  }, [router.asPath]);

  useEffect(() => {
    trackPageView(router.pathname);
  }, [router.pathname]);

  return null;
};

export default function App({ Component, pageProps }: AppProps) {
  const router = useRouter();
  useEffect(() => {
    const cleanup = initPerformanceMonitoring();
    return () => {
      cleanup?.();
    };
  }, []);

  return (
    <>
      <Head>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
      </Head>
      <div className={`${inter.variable} ${pacifico.variable} font-sans flex min-h-screen flex-col`}>
        <PageTracker />
        <Navbar />
        <main id="main" tabIndex={-1} className="flex-grow">
          <Component {...pageProps} />
        </main>
        <Footer />
        <WhatsAppButton />
        {['/about', '/contact', '/terms'].includes(router.pathname) && (
          <Tomy area="website" routeKey={router.pathname} topic="Getting started" clue="website" actions={[
            { label: 'Explore the previews', run: () => void router.push('/#try-studytomy') },
            { label: 'Try the floating lab', run: () => void router.push('/#labs') },
            { label: 'Compare plans', run: () => void router.push('/#plans') },
          ]} />
        )}
        <CookieConsent />
      </div>
    </>
  );
}
