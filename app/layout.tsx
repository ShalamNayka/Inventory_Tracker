import type { Metadata } from 'next';
import { Geist, Geist_Mono } from 'next/font/google';
import './globals.css';
import '../src/index.css';
import '../src/App.css';
import DashboardShell from './components/dashboard-shell';
import { LanguageProvider } from './components/language-context';

const geistSans = Geist({ variable: '--font-geist-sans', subsets: ['latin'] });
const geistMono = Geist_Mono({ variable: '--font-geist-mono', subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'Inventory Tracker',
  description: 'Manage products, stock levels, and inventory history.',
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body className={`${geistSans.variable} ${geistMono.variable}`}>
        <LanguageProvider><DashboardShell>
          {children}
          <footer className="site-footer">Inventory Tracker · Day 3 — Next.js App Router</footer>
        </DashboardShell></LanguageProvider>
      </body>
    </html>
  );
}
