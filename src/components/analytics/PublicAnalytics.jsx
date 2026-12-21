'use client';
import {usePathname} from 'next/navigation';
import Script from 'next/script';

export default function PublicAnalytics() {
  const path = usePathname();
  if (path.startsWith('/admin')) return null;
  return <>
    <Script id="google-tag-manager" strategy="afterInteractive"
      src="https://www.googletagmanager.com/gtm.js?id=GTM-KZZ8VFPC"/>
    <Script id="google-analytics-data-layer" strategy="afterInteractive">
      {`window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
gtag('js', new Date());`}
    </Script>
  </>;
}
