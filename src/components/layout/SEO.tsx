import { Helmet } from 'react-helmet-async';
import { useLocation } from 'react-router-dom';

interface SEOProps {
  title?: string;
  description?: string;
  image?: string;
  type?: string;
}

const defaultTitle = 'CheckNet - İnternet Kesinti Analiz Platformu';
const defaultDescription = 'Türkiye genelinde internet kesintilerini analiz eden, kullanıcı bildirimleriyle bölgesel mi kişisel mi olduğunu istatistiksel olarak gösteren profesyonel platform';
const defaultImage = '/og-image.png';
const siteUrl = import.meta.env.VITE_SITE_URL || 'https://checknet.app';

export function SEO({ title, description, image, type = 'website' }: SEOProps) {
  const location = useLocation();
  const fullUrl = `${siteUrl}${location.pathname}`;
  const seoTitle = title ? `${title} | CheckNet` : defaultTitle;
  const seoDescription = description || defaultDescription;
  const seoImage = image || `${siteUrl}${defaultImage}`;

  return (
    <Helmet>
      {/* Primary Meta Tags */}
      <title>{seoTitle}</title>
      <meta name="title" content={seoTitle} />
      <meta name="description" content={seoDescription} />

      {/* Open Graph / Facebook */}
      <meta property="og:type" content={type} />
      <meta property="og:url" content={fullUrl} />
      <meta property="og:title" content={seoTitle} />
      <meta property="og:description" content={seoDescription} />
      <meta property="og:image" content={seoImage} />
      <meta property="og:site_name" content="CheckNet" />
      <meta property="og:locale" content="tr_TR" />

      {/* Twitter */}
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:url" content={fullUrl} />
      <meta name="twitter:title" content={seoTitle} />
      <meta name="twitter:description" content={seoDescription} />
      <meta name="twitter:image" content={seoImage} />

      {/* Additional Meta Tags */}
      <meta name="robots" content="index, follow" />
      <meta name="language" content="Turkish" />
      <meta name="revisit-after" content="7 days" />
      <link rel="canonical" href={fullUrl} />

      {/* JSON-LD Structured Data */}
      <script type="application/ld+json">
        {JSON.stringify({
          '@context': 'https://schema.org',
          '@type': 'WebApplication',
          name: 'CheckNet',
          description: seoDescription,
          url: siteUrl,
          applicationCategory: 'UtilityApplication',
          operatingSystem: 'Web',
          offers: {
            '@type': 'Offer',
            price: '0',
            priceCurrency: 'TRY',
          },
        })}
      </script>
    </Helmet>
  );
}

