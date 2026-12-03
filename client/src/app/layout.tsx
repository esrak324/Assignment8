import type { Metadata } from 'next';
import { Inter, Playfair_Display } from 'next/font/google';
import React from 'react';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from '@/components/AuthProvider';
import { Footer } from '@/components/Footer';
import { Navbar } from '@/components/Navbar';
import './globals.css';

const playfair = Playfair_Display({
  subsets: ['latin'],
  weight: ['500', '600', '700'],
  variable: '--font-playfair',
  display: 'swap',
});

const inter = Inter({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-inter',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'BookNook – A Small Online Library',
  description:
    'A curated minimalist online library for discovering, borrowing, and managing books.',
  openGraph: {
    title: 'BookNook – A Small Online Library',
    description:
      'A curated minimalist online library for discovering, borrowing, and managing books.',
    type: 'website',
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      data-theme="booknook"
      className={`${playfair.variable} ${inter.variable}`}
    >
      <body className="flex min-h-screen flex-col bg-base-100 text-base-content font-sans">
        <AuthProvider>
          <Navbar />
          <main className="flex-1">{children}</main>
          <Footer />
          <Toaster
            position="bottom-right"
            toastOptions={{
              duration: 3800,
              style: {
                background: '#1B4332',
                color: '#FAF7F0',
                border: '1px solid #B88B36',
                fontSize: '14px',
              },
              error: {
                style: {
                  background: '#9B2C2C',
                  color: '#FAF7F0',
                  border: '1px solid #E4DBC6',
                },
              },
            }}
          />
        </AuthProvider>
      </body>
    </html>
  );
}
