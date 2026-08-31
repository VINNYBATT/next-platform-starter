import type { Metadata } from 'next';
import './globals.css';
import { Sidebar } from '@/components/nav/Sidebar';
import { BottomNav } from '@/components/nav/BottomNav';
import { TopBar } from '@/components/nav/TopBar';
import { ResponsibleGamblingBanner } from '@/components/rg/ResponsibleGamblingBanner';
import { ToastProvider } from '@/components/ui/Toast';
import { PageTransition } from '@/components/motion/PageTransition';

export const metadata: Metadata = {
  title: 'OtherSideBet — See the game from the other side',
  description:
    'Casino intelligence and bankroll risk analytics. Understand RTP, house edge, and simulate outcomes before you play — never a guarantee of profit.',
  icons: { icon: '/icon.svg' },
  manifest: '/manifest.webmanifest',
};

export const viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#0b0f14',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <ToastProvider>
          <div className="flex min-h-screen">
            <Sidebar />
            <div className="flex min-h-screen flex-1 flex-col">
              <TopBar />
              <main className="flex-1 pb-20 md:pb-0">
                <PageTransition>{children}</PageTransition>
              </main>
              <ResponsibleGamblingBanner />
            </div>
          </div>
          <BottomNav />
        </ToastProvider>
      </body>
    </html>
  );
}
