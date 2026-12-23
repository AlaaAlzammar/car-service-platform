// src/components/layout/Footer.tsx
import Link from 'next/link';
import { Phone, Shield, MapPin } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-slate-900 text-slate-300 mt-8 border-t border-slate-800">
      <div className="max-w-6xl mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div>
            <h3 className="text-white text-lg font-bold mb-3 flex items-center gap-2">
              <span>منصة سحب وصيانة السيارات - غزة</span>
            </h3>
            <p className="text-sm text-slate-300 leading-relaxed">
              خدمة متكاملة لسحب سيارتك المعطلة من عند بيتك إلى أفضل الميكانيكيين المعتمدين في غزة وإعادتها لباب بيتك بعد إتمام الصيانة وبأسعار واضحة وموثوقة.
            </p>
          </div>

          <div>
            <h4 className="text-white font-semibold mb-3">روابط مهمة</h4>
            <ul className="space-y-2 text-sm text-slate-300">
              <li>
                <Link href="/request" className="hover:text-white transition">طلب سحب وإصلاح سيارة</Link>
              </li>
              <li>
                <Link href="/terms" className="hover:text-white transition">شروط الخدمة والمسؤولية</Link>
              </li>
              <li>
                <Link href="/mechanic/login" className="hover:text-white transition">بوابة دخول الميكانيكيين</Link>
              </li>
              <li>
                <Link href="/admin/login" className="hover:text-white transition">لوحة تحكم المشرف</Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-white font-semibold mb-3">النطاق والدعم</h4>
            <div className="space-y-2 text-sm text-slate-300">
              <p className="flex items-center gap-2">
                <MapPin className="w-4 h-4 text-brand-400" />
                <span>الخدمة مفعلة حالياً في: مدينة غزة ومحيطها</span>
              </p>
              <p className="flex items-center gap-2">
                <Phone className="w-4 h-4 text-brand-400" />
                <span>هاتف الطوارئ والاستفسار: 0599123456</span>
              </p>
              <p className="flex items-center gap-2">
                <Shield className="w-4 h-4 text-brand-400" />
                <span>الدفع كاش عند الاستلام ولا يوجد دفع إلكتروني</span>
              </p>
            </div>
          </div>
        </div>

        <div className="border-t border-slate-800 mt-10 pt-6 text-center text-xs text-slate-300">
          <p>© {new Date().getFullYear()} منصة صيانة ونش غزة. جميع الحقوق محفوظة.</p>
        </div>
      </div>
    </footer>
  );
}
