import type { Metadata } from 'next';
import './globals.css';
import { Toaster } from "@/components/ui/toaster";
import { FirebaseClientProvider } from '@/firebase/client-provider';
import { AuthProvider } from '@/context/AuthContext';
import { TabProvider } from '@/context/TabContext';
import { FirebaseErrorListener } from '@/components/FirebaseErrorListener';
import { Providers } from './providers';
import { GlobalErrorBoundary } from '@/components/GlobalErrorBoundary';

export const metadata: Metadata = {
  title: 'BSIHub Student CRM',
  description: 'Manage student lifecycle from lead to enrollment.',
  icons: {
    icon: [], 
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased">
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
