import type { Metadata } from 'next';
import { Toaster } from 'react-hot-toast';
import './globals.css';

export const metadata: Metadata = {
  title: 'LaporSMANSE - Sistem Pengaduan Siswa SMAN 11 Semarang',
  description: 'Platform resmi pengaduan dan pelaporan untuk siswa SMAN 11 Semarang.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id">
      <body className="antialiased min-h-screen flex flex-col">
        {children}
        <Toaster 
          position="top-center"
          toastOptions={{
            style: {
              background: '#FFFFFF',
              color: '#1C1412',
              fontFamily: '"Inter", sans-serif',
              fontSize: '14px',
              border: '1px solid #E5E5E5',
              boxShadow: '0 4px 6px -1px rgba(59, 35, 20, 0.08)',
              borderRadius: '12px',
            },
            success: {
              iconTheme: {
                primary: '#2D6A4F',
                secondary: '#FFFFFF',
              },
            },
            error: {
              iconTheme: {
                primary: '#7F1D1D',
                secondary: '#FFFFFF',
              },
            },
          }}
        />
      </body>
    </html>
  );
}
