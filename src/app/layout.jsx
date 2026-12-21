import '../portfolio.css';
import {Suspense} from 'react';
import PublicAnalytics from '../components/analytics/PublicAnalytics';
import BackToTop from '../components/BackToTop';
import TrafficTracker from '../components/analytics/TrafficTracker';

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
    <Suspense fallback={null}><TrafficTracker/></Suspense>
    <PublicAnalytics/>
  </body></html>;
}
