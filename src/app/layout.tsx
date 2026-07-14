import type { Metadata } from 'next';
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
    <html lang="en" className="antialiased">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800;900&display=swap" rel="stylesheet" />
      </head>
      <body className="font-body antialiased text-foreground overflow-x-hidden">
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