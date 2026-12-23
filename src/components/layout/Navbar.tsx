import Link from 'next/link';
import Image from 'next/image';

export default function Navbar() {
  return (
    <header className="sticky top-0 z-50 border-b border-slate-200 bg-white">
      <div className="max-w-6xl mx-auto px-3 min-[360px]:px-5 h-16 md:h-20 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2 font-black md:text-xl">
          <Image src="/logo.svg" alt="" width={56} height={42} className="w-10 min-[360px]:w-12 md:w-14" priority />
          <span>ونش وصيانة <span className="text-brand-600">غزة</span></span>
        </Link>
        <nav className="hidden md:flex gap-8 font-bold text-slate-600">
          <Link href="/#steps" className="hover:text-brand-600">كيف تعمل الخدمة؟</Link>
          <Link href="/#faq" className="hover:text-brand-600">أسئلة شائعة</Link>
          <Link href="/admin" className="hover:text-brand-600">بوابة الإدارة</Link>
        </nav>
        <Link href="/request" className="border border-brand-600 text-brand-700 hover:bg-brand-50 px-2 min-[360px]:px-4 py-2 rounded-lg font-bold">طلب خدمة</Link>
      </div>
    </header>
  );
}
