// src/app/layout.tsx
import type { Metadata } from 'next';
import './globals.css';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';

// كل الصفحات تقرأ بيانات حية من طبقة التخزين، فلا نولدها كصفحات ثابتة وقت البناء
export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  icons: { icon: '/logo.svg' },
  title: 'منصة سحب وصيانة السيارات - غزة',
  description: 'اسحب سيارتك المعطلة من عند بيتك في غزة إلى ورشة ميكانيكي موثوق وأرجعها لباب بيتك بسهولة وأمان.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ar" dir="rtl">
      <body className="min-h-screen flex flex-col font-tajawal bg-slate-50 text-slate-900 antialiased">
        <Navbar />
        <main className="flex-1">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
