import type { Metadata } from 'next';
import './globals.css';
import { Toaster } from "@/components/ui/toaster";
import { FirebaseClientProvider } from '@/firebase/client-provider';
import { AuthProvider } from '@/context/AuthContext';
import { TabProvider } from '@/context/TabContext';
import { FirebaseErrorListener } from '@/components/FirebaseErrorListener';
import { Providers } from './providers';
import { GlobalErrorBoundary } from '@/components/GlobalErrorBoundary';

/**
 * Root Metadata for basechan crm
 * Configured to prevent static build errors related to missing favicons.
 */
export const metadata: Metadata = {
  title: 'basechan crm | Student Recruitment ERP',
  description: 'Authorized terminal for Global Student Recruitment and SIS management.',
  icons: {
    icon: 'https://picsum.photos/seed/bsi/32/32',
    shortcut: 'https://picsum.photos/seed/bsi/32/32',
    apple: 'https://picsum.photos/seed/bsi/180/180',
  }
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="antialiased">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800;900&display=swap" rel="stylesheet" />
      </head>
      <body className="font-body antialiased bg-background text-foreground overflow-x-hidden">
        <Providers>
          <GlobalErrorBoundary>
            <FirebaseClientProvider>
              <AuthProvider>
                <TabProvider>
                  <FirebaseErrorListener />
                  {children}
                  <Toaster />
                </TabProvider>
              </AuthProvider>
            </FirebaseClientProvider>
          </GlobalErrorBoundary>
        </Providers>
      </body>
    </html>
  );
}
