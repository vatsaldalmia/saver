import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import { TRPCReactProvider } from '@/trpc/client';
import { Navbar } from '@/components/Navbar';
import { Toaster } from '@/components/ui/sonner';
import { AuthProvider } from '@/components/AuthProvider';
import { GlobalAlertListener } from './GlobalAlertListener';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'SAVER | Smart Accident & Vehicle Emergency Response',
  description: 'AI-driven driver assistance and traffic management system powered by IoT sensors and real-time data analysis.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark" suppressHydrationWarning>
      <body className={`${inter.className} min-h-screen bg-background text-foreground antialiased`}>
        <TRPCReactProvider>
          <AuthProvider>
            <Navbar />
            <GlobalAlertListener />
            <main className="min-h-[calc(100vh-3.5rem)]">
              {children}
            </main>
            <Toaster richColors position="top-right" />
          </AuthProvider>
        </TRPCReactProvider>
      </body>
    </html>
  );
}
