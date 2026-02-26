import { Helmet } from '@dr.pogodin/react-helmet';

type Props = {
  title?: string;
  description?: string;
  path?: string;
  image?: string;
  noIndex?: boolean;
};

const getSiteUrl = (): string => {
  const siteUrl = import.meta.env.VITE_SITE_URL;
  if (!siteUrl) {
    if (typeof window !== 'undefined') {
      console.warn(
        'VITE_SITE_URL environment variable is not set. Using current origin as fallback.'
      );
      return window.location.origin;
    }
    console.warn(
      'VITE_SITE_URL environment variable is not set. Using default localhost.'
    );
    return 'http://localhost:5173';
  }
  return siteUrl;
};

const SITE_URL = getSiteUrl();

export default function SEO({
  title = 'Sinergy of Carmen',
  description = 'Your ultimate guide to Limbus Company.',
  path = '/',
  image = '/og-image.jpg',
  noIndex = false,
}: Props) {
  const url = `${SITE_URL}${path}`;
  const img = image.startsWith('http') ? image : `${SITE_URL}${image}`;

  return (
    <Helmet>
      <title>{title}</title>
      <meta name="description" content={description} />
      <link rel="canonical" href={url} />
      {noIndex && <meta name="robots" content="noindex,nofollow" />}

      <meta property="og:type" content="website" />
      <meta property="og:site_name" content="Sinergy of Carmen" />
      <meta property="og:title" content={title} />
      <meta property="og:description" content={description} />
      <meta property="og:url" content={url} />
      <meta property="og:image" content={img} />

      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={title} />
      <meta name="twitter:description" content={description} />
      <meta name="twitter:image" content={img} />
    </Helmet>
  );
}
