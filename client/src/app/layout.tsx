import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import { AuthProvider } from '@/context/AuthContext';
import { Toaster } from 'react-hot-toast';
import HelpChat from '@/components/chat/HelpChat';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'PawConnect - Rescue. Adopt. Love.',
  description: 'Connecting stray dogs with loving homes. Report strays, adopt, donate, and make a difference.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className={`${inter.className} antialiased`}>
        <AuthProvider>
          <Toaster position="top-right" toastOptions={{ duration: 4000 }} />
          {children}
          <HelpChat />
        </AuthProvider>
      </body>
    </html>
  );
}
