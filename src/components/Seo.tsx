import Head from 'next/head';
import { useTranslation } from '@/hooks/useTranslation';
import { SITE_NAME, SITE_URL } from '@/lib/site';

const PT_URL = SITE_URL;
const EN_URL = `${SITE_URL}/en`;

export default function Seo() {
  const { t, locale } = useTranslation();
  const isEnglish = locale === 'en';
  const url = isEnglish ? EN_URL : PT_URL;
  const title = t('seo.title');
  const description = t('seo.description');

  return (
    <Head>
      <title>{title}</title>
      <meta name="description" content={description} />
      <link rel="canonical" href={url} />
      <link rel="alternate" hrefLang="pt-BR" href={PT_URL} />
      <link rel="alternate" hrefLang="en" href={EN_URL} />
      <link rel="alternate" hrefLang="x-default" href={PT_URL} />
      <meta property="og:type" content="website" />
      <meta property="og:site_name" content={SITE_NAME} />
      <meta property="og:title" content={title} />
      <meta property="og:description" content={description} />
      <meta property="og:url" content={url} />
      <meta property="og:locale" content={isEnglish ? 'en_US' : 'pt_BR'} />
      <meta property="og:locale:alternate" content={isEnglish ? 'pt_BR' : 'en_US'} />
      <meta name="twitter:card" content="summary" />
    </Head>
  );
}
