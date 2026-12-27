import Head from 'next/head';
import { faq } from '@/content/marketing';
import { portal } from '@/config/portal';

const url = 'https://www.studytomy.com/';
const title = 'Studytomy | Online Learning, Practice & Expert Tutoring';
const description =
  'Explore Maths, English and Science with Studytomy Portal. Try an interactive lesson, track your progress or book a free online tutoring trial.';
const image = url + 'studytomy-learning.png';
const org = { '@id': url + '#school' };
const graph = [
  {
    ...org,
    '@type': 'EducationalOrganization',
    name: 'Studytomy',
    url,
    logo: url + 'studytomy-mark.png',
    email: 'info@studytomy.com',
  },
  { '@type': 'WebSite', name: 'Studytomy', url, publisher: org },
  { '@type': 'WebPage', url, name: title, description, inLanguage: 'en-GB', publisher: org },
  { '@type': 'Service', name: 'Online tutoring', url: url + 'book-trial/', provider: org },
  {
    '@type': 'SoftwareApplication',
    name: 'Studytomy Portal',
    url: portal.home,
    applicationCategory: 'EducationalApplication',
    operatingSystem: 'Web',
    provider: org,
  },
  {
    '@type': 'FAQPage',
    mainEntity: faq.map(([name, text]) => ({
      '@type': 'Question',
      name,
      acceptedAnswer: { '@type': 'Answer', text },
    })),
  },
];
export default function Metadata() {
  return (
    <Head>
      <title>{title}</title>
      <link rel="canonical" href={url} />
      <meta name="description" content={description} />
      <meta name="robots" content="index,follow" />
      <meta property="og:type" content="website" />
      <meta property="og:url" content={url} />
      <meta property="og:title" content={title} />
      <meta property="og:description" content={description} />
      <meta property="og:image" content={image} />
      <meta property="og:image:alt" content="Studytomy fractions lesson with a sailing boat and lighthouse" />
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={title} />
      <meta name="twitter:description" content={description} />
      <meta name="twitter:image" content={image} />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }).replace(
            /</g,
            '\\u003c',
          ),
        }}
      />
    </Head>
  );
}
