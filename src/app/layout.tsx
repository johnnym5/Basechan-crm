import type { Metadata } from 'next';
import { Roboto } from 'next/font/google';
import './globals.css';
import { Toaster } from "@/components/ui/toaster";
import { FirebaseClientProvider } from '@/firebase/client-provider';
import { AuthProvider } from '@/context/AuthContext';
import { TabProvider } from '@/context/TabContext';
import { FirebaseErrorListener } from '@/components/FirebaseErrorListener';
import { Providers } from './providers';
import { GlobalErrorBoundary } from '@/components/GlobalErrorBoundary';
import { GlobalErrorInterceptor } from '@/components/resilience/GlobalErrorInterceptor';
import { GlobalStudentProfileDialog } from '@/components/students/GlobalStudentProfileDialog';
import { GlobalBatchActionDialog } from '@/components/leads/GlobalBatchActionDialog';

// Configure Google Material 3 official font (Roboto) with Next.js font optimization
const roboto = Roboto({
  weight: ['300', '400', '500', '700'],
  subsets: ['latin'],
  variable: '--font-sans',
  display: 'swap',
});

/**
 * Root Metadata for basechan crm
 */
export const metadata: Metadata = {
  title: 'basechan crm | Student Recruitment ERP',
  description: 'Authorized portal for Global Student Recruitment and SIS management.',
  icons: {
    icon: '/images/logo.png',
    shortcut: '/images/logo.png',
    apple: '/images/logo.png',
  }
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`antialiased ${roboto.variable}`}>
      <body className="min-h-screen bg-background font-sans text-foreground antialiased overflow-x-hidden">
        <Providers>
          <GlobalErrorBoundary>
            <FirebaseClientProvider>
              <AuthProvider>
                <TabProvider>
                  <FirebaseErrorListener />
                  <GlobalErrorInterceptor />
                  <GlobalStudentProfileDialog />
                  <GlobalBatchActionDialog />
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