// src/app/terms/page.tsx
import Link from 'next/link';
import { ShieldCheck, ArrowRight, FileText, Phone } from 'lucide-react';
import { getSettings } from '@/lib/store';

export default async function TermsPage() {
  const settings = await getSettings();

  return (
    <div className="max-w-3xl mx-auto px-4 py-12">
      <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-10 shadow-sm space-y-6">
        <div className="flex items-center justify-between border-b border-slate-100 pb-4">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-6 h-6 text-brand-600" />
            <h1 className="text-2xl font-black text-slate-900">شروط الخدمة وسياسة المسؤولية</h1>
          </div>
          <Link
            href="/"
            className="text-xs font-bold text-slate-500 hover:text-slate-800 flex items-center gap-1"
          >
            <span>العودة للرئيسية</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="prose prose-slate text-sm leading-relaxed space-y-4 text-slate-700">
          <div className="p-4 bg-brand-50 rounded-2xl border border-brand-200 text-brand-900 font-medium">
            {settings.terms_text}
          </div>

          <h3 className="font-extrabold text-slate-900 text-base">1. نطاق الخدمة</h3>
          <p>
            تعمل المنصة كوسيط تقني ولوجستي في مدينة غزة ومحيطها لربط مالكي المركبات المعطلة بشركات سحب وورش صيانة معتمدة تم فحصها من قبل الإدارة.
          </p>

          <h3 className="font-extrabold text-slate-900 text-base">2. آلية الدفع والأجور</h3>
          <ul className="list-disc list-inside space-y-1 text-slate-600">
            <li>
              <strong>أجرة السحب (ذهاباً وإياباً):</strong> تُدفع نقداً (كاش) لسائق الونش مباشرة عند استلام السيارة من موقع الزبون.
            </li>
            <li>
              <strong>تكلفة الإصلاح والصيانة:</strong> تُدفع نقداً (كاش) للميكانيكي مباشرة عند استلام السيارة بعد انتهاء الصيانة. لا يتعامل الموقع مع أي دفع إلكتروني.
            </li>
          </ul>

          <h3 className="font-extrabold text-slate-900 text-base">3. الفحص والموافقة على السعر</h3>
          <p>
            يلتزم الميكانيكي بفحص المركبة وإدخال السعر المتوقع قبل البدء بأي أعمال صيانة. يحق للزبون رفض السعر، وفي هذه الحالة تُعاد السيارة بالونش دون تحصيل أي أجور صيانة.
          </p>

          <h3 className="font-extrabold text-slate-900 text-base">4. التواصل والدعم</h3>
          <p>
            لأي استفسارات أو شكاوى يرجى الاتصال على رقم الدعم المعتمد:{' '}
            <a href={`tel:${settings.support_phone}`} className="text-brand-600 font-bold underline">
              {settings.support_phone}
            </a>
          </p>
        </div>
      </div>
    </div>
  );
}
