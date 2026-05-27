import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import { Toaster } from 'react-hot-toast';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-sans',
});

export const metadata: Metadata = {
  title: 'FleetGuard Pro — Fleet In-Time Telemetry & Monitoring',
  description: 'Enterprise fleet management platform with real-time sensor data, automated warnings, and predictive maintenance tracking.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es" className={`${inter.variable} h-full antialiased dark`}>
      <body className="min-h-full flex flex-col bg-[#060b17] font-sans text-foreground">
        <Toaster
          position="bottom-right"
          toastOptions={{
            style: {
              background: '#0a0f1ed0',
              backdropFilter: 'blur(8px)',
              color: '#fff',
              border: '1px solid rgba(255, 255, 255, 0.08)',
              borderRadius: '12px',
              fontSize: '13px',
              padding: '12px 16px',
              boxShadow: '0 10px 30px -10px rgba(0,0,0,0.5)',
            },
          }}
        />
        {children}
      </body>
    </html>
  );
}
