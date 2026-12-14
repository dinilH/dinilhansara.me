import '../portfolio.css';

export const metadata = {
  metadataBase: new URL('https://dinil-hansara-portfolio-v2.focuseddecor256.chatgpt.site'),
  icons: { icon: '/assets/dinil.png' },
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
    images: [{url: '/assets/dinil.png',width: 71,height: 72,alt: 'Dinil Hansara'}]
  },
  twitter: {card: 'summary',title: 'Dinil Hansara-UX Designer',description: 'UX design and development projects by Dinil Hansara.',images: ['/assets/dinil.png']},
  alternates: {canonical: '/'}
};

export default function RootLayout({ children }) {
  return <html lang="en"><body>{children}</body></html>;
}
