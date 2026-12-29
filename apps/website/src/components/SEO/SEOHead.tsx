import Head from 'next/head';
import { subjectList, subjects } from '@/content/marketing';

interface SEOProps {
  title?: string;
  description?: string;
  keywords?: string;
  canonicalUrl?: string;
  ogType?: string;
  ogImage?: string;
}

const SEOHead = ({
  title = 'Studytomy | AI-Assisted Online Learning',
  description = `Study ${subjectList} at your own pace with lessons, quizzes and AI help from Studytomy Portal.`,
  keywords = `Studytomy, AI-assisted learning, online learning, interactive lessons, practice quizzes, ${subjects.map(({ name }) => name).join(', ')}, Sri Lankan school subjects`,
  canonicalUrl,
  ogType = 'website',
  ogImage = 'https://studytomy.com/studytomy-learning.png',
}: SEOProps) => {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://studytomy.com';
  const ensureTrailingSlash = (url: string) => (url.endsWith('/') ? url : `${url}/`);
  const fullCanonicalUrl = (() => {
    if (!canonicalUrl) return ensureTrailingSlash(siteUrl);
    if (canonicalUrl.startsWith('http')) return ensureTrailingSlash(canonicalUrl);
    const combined = `${siteUrl}${canonicalUrl}`;
    return ensureTrailingSlash(combined);
  })();

  // next/head only reads plain tags, so this component has to bring its own Head.
  return (
    <Head>
      <title>{title}</title>
      <meta name="description" content={description} />
      <meta name="keywords" content={keywords} />
      <link rel="canonical" href={fullCanonicalUrl} />
      <meta property="og:title" content={title} />
      <meta property="og:description" content={description} />
      <meta property="og:type" content={ogType} />
      <meta property="og:url" content={fullCanonicalUrl} />
      <meta property="og:image" content={ogImage} />
      <meta property="og:image:width" content="1200" />
      <meta property="og:image:height" content="630" />
      <meta property="og:image:alt" content="Studytomy fractions lesson with a sailing boat and lighthouse" />
      <meta property="og:locale" content="en_GB" />
      <meta property="og:site_name" content="Studytomy" />
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={title} />
      <meta name="twitter:description" content={description} />
      <meta name="twitter:image" content={ogImage} />
      <meta name="twitter:site" content="@studytomy" />
      <meta name="twitter:creator" content="@studytomy" />
      <meta name="apple-mobile-web-app-title" content="Studytomy" />
      <meta name="theme-color" content="#003049" />
    </Head>
  );
};

export default SEOHead;
