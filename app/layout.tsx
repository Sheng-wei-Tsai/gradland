import { ANALYTICS_OPT_IN, CONSENT_COOKIE } from '@/lib/analytics-consent';
import type { Metadata, Viewport } from 'next';
import { FEED, SHARE_IMAGE } from '@/lib/seo';
import { Space_Grotesk, Lora, Caveat } from 'next/font/google';
import { cookies } from 'next/headers';
import './globals.css';
import Header from '@/components/Header';
import Breadcrumb from '@/components/Breadcrumb';
import Footer from '@/components/Footer';
import { AuthProvider } from '@/components/AuthProvider';
import LangProvider from '@/components/LangProvider';
import Analytics from '@/components/Analytics';
import CookieConsent from '@/components/CookieConsent';
import { Toaster } from 'sonner';

// ── Fonts loaded via next/font — zero render-blocking, auto-subsetted ──────────
const spaceGrotesk = Space_Grotesk({
  subsets: ['latin'],
  weight: ['300', '400', '500', '600', '700'],
  variable: '--font-space',
  display: 'swap',
});

const lora = Lora({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  style: ['normal', 'italic'],
  variable: '--font-lora',
  display: 'swap',
});

const caveat = Caveat({
  subsets: ['latin'],
  weight: ['500', '600'],
  variable: '--font-caveat',
  display: 'swap',
});

const BASE_URL = process.env.NEXT_PUBLIC_APP_URL ?? 'https://gradland.au';

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
  userScalable: true,
  // `cover` lets background bleed into the iPhone notch / Dynamic Island; pair
  // with `env(safe-area-inset-*)` in components that sit at screen edges.
  viewportFit: 'cover',
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#fffaf0' },
    { media: '(prefers-color-scheme: dark)',  color: '#102928' },
  ],
};

const HOME_TITLE = 'Australian IT Jobs by Work Rights, and Market Data · Gradland';
const HOME_DESCRIPTION = 'For international students and 485, 482 and PR applicants in IT. Browse Australian IT jobs by the work rights each ad states, and read market figures with their sources.';

export const metadata: Metadata = {
  metadataBase: new URL(BASE_URL),
  title: { default: HOME_TITLE, template: '%s · Gradland' },
  description: HOME_DESCRIPTION,
  alternates: { types: FEED },
  openGraph: {
    title: HOME_TITLE,
    description: HOME_DESCRIPTION,
    type: 'website',
    url: BASE_URL,
    images: [SHARE_IMAGE],
  },
  twitter: {
    card: 'summary_large_image',
    title: HOME_TITLE,
    description: HOME_DESCRIPTION,
    images: [SHARE_IMAGE.url],
  },
  robots: { index: true, follow: true },
  appleWebApp: {
    capable: true,
    title: 'Gradland',
    statusBarStyle: 'black-translucent',
  },
  formatDetection: { telephone: false },
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const cookieStore = await cookies();
  const analyticsConsented = cookieStore.get(CONSENT_COOKIE)?.value === ANALYTICS_OPT_IN;

  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      data-theme="light"
      suppressHydrationWarning
      className={`${spaceGrotesk.variable} ${lora.variable} ${caveat.variable}`}
    >
      <head>
        {/* Preconnect to avatar CDNs — reduces LCP for logged-in users */}
        <link rel="preconnect" href="https://lh3.googleusercontent.com" />
        <link rel="preconnect" href="https://avatars.githubusercontent.com" />
      </head>
      <body suppressHydrationWarning>
        <AuthProvider>
          <LangProvider>
          <a href="#main-content" className="skip-to-content">Skip to content</a>
          <Analytics initialConsent={analyticsConsented} />
          <Header />
          <CookieConsent />
          <Breadcrumb />
          <main id="main-content" style={{ minHeight: '70vh' }}>
            {children}
          </main>
          <Footer />
          <Toaster
            position="bottom-right"
            toastOptions={{
              style: {
                fontFamily: 'inherit',
                fontSize: '0.88rem',
                borderRadius: '10px',
                border: '1px solid var(--parchment)',
              },
            }}
          />
          </LangProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
