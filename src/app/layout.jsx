import '../portfolio.css';
import Script from 'next/script';
import BackToTop from '../components/BackToTop';

export const metadata = {
  metadataBase: new URL('https://www.dinilhansara.me'),
  icons: { icon: { url: '/favicon.png', sizes: '144x144', type: 'image/png' } },
  title: {default: 'Dinil Hansara-UX Designer', template: '%s | Dinil Hansara-UX Designer'},
  description: 'Portfolio of Dinil Hansara, a UX designer based in Sri Lanka. Explore product design, UX work and development projects.',
  applicationName: 'Dinil Hansara Portfolio',
  authors: [{name: 'Dinil Hansara'}],
  creator: 'Dinil Hansara',
  robots: {index: true, follow: true},
  openGraph: {
    type: 'website',
    locale: 'en_US',
    siteName: 'Dinil Hansara-UX Designer',
    title: 'Dinil Hansara-UX Designer',
    description: 'Product design, UX and development work by Dinil Hansara.',
    url: '/',
    images: [{url: '/assets/dinil%20pic.png',width: 71,height: 72,alt: 'Dinil Hansara'}]
  },
  twitter: {card: 'summary',title: 'Dinil Hansara-UX Designer',description: 'UX design and development projects by Dinil Hansara.',images: ['/assets/dinil%20pic.png']},
  alternates: {canonical: '/'}
};

export default function RootLayout({ children }) {
  return <html lang="en"><body>{children}
    <BackToTop/>
    <Script
      id="google-tag-manager"
      strategy="afterInteractive"
      src="https://www.googletagmanager.com/gtm.js?id=GTM-KZZ8VFPC"
    />
    <Script id="google-analytics-data-layer" strategy="afterInteractive">
      {`window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
gtag('js', new Date());`}
    </Script>
  </body></html>;
}
