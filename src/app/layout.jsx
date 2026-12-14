import '../portfolio.css';

export const metadata = {
  icons: { icon: '/assets/dinil.png' },
  title: 'Dinil Hansara — UX Designer',
  description: 'Selected design work by Dinil Hansara, a UX designer based in Sri Lanka.',
};

export default function RootLayout({ children }) {
  return <html lang="en"><body>{children}</body></html>;
}
