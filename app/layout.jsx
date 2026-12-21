import './globals.css';
import Entete from '@/components/Entete';
import PiedDePage from '@/components/PiedDePage';
import { SITE_NOM, SITE_SLOGAN, SITE_DESCRIPTION, SITE_URL } from '@/lib/site';

export const metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: `${SITE_NOM} — ${SITE_SLOGAN}`,
    template: `%s · ${SITE_NOM}`,
  },
  description: SITE_DESCRIPTION,
  applicationName: SITE_NOM,
  openGraph: {
    type: 'website',
    locale: 'fr_FR',
    siteName: SITE_NOM,
    title: `${SITE_NOM} — ${SITE_SLOGAN}`,
    description: SITE_DESCRIPTION,
    url: '/',
    images: [
      {
        url: '/og/defaut.png',
        width: 1200,
        height: 630,
        alt: `${SITE_NOM} — ${SITE_SLOGAN}`,
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: `${SITE_NOM} — ${SITE_SLOGAN}`,
    description: SITE_DESCRIPTION,
    images: ['/og/defaut.png'],
  },
  robots: { index: true, follow: true },
};

export const viewport = {
  themeColor: '#00b050',
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({ children }) {
  return (
    <html lang="fr">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Bitter:wght@600;700&family=Bodoni+Moda:opsz,wght@6..96,500;6..96,600&family=Cinzel:wght@700&family=Inter:wght@400;500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>
        <Entete />
        <main>
          <div className="conteneur">{children}</div>
        </main>
        <PiedDePage />
      </body>
    </html>
  );
}
