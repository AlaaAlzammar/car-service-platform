// src/app/admin/settings/page.tsx
import Link from 'next/link';
import { Settings, Save, ArrowRight, DollarSign, Shield, Phone, FileText } from 'lucide-react';
import { getSettings } from '@/lib/store';
import { adminUpdateSettingsAction } from '@/app/actions/admin';

export default async function AdminSettingsPage() {
  const settings = await getSettings();

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Link href="/admin" className="text-xs text-slate-400 hover:text-slate-600">لوحة المشرف</Link>
            <span className="text-xs text-slate-300">/</span>
            <span className="text-xs font-bold text-brand-600">إعدادات المنصة والعمولات</span>
          </div>
          <h1 className="text-2xl font-black text-slate-900">إعدادات النظام العامة</h1>
        </div>
      </div>

      <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-sm">
        <form action={adminUpdateSettingsAction} className="space-y-6">
          {/* 1. التسعير والعمولات */}
          <div className="space-y-4">
            <h2 className="text-sm font-extrabold text-slate-900 flex items-center gap-2 border-b border-slate-100 pb-2">
              <DollarSign className="w-4 h-4 text-emerald-600" />
              <span>العمولات والأسعار الافتراضية</span>
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  عمولة المنصة الثابتة لكل سيارة مستلمة (شيكل)
                </label>
                <input
                  type="number"
                  name="default_commission_amount"
                  defaultValue={settings.default_commission_amount}
                  required
                  min="0"
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm font-bold outline-none focus:ring-2 focus:ring-brand-500"
                />
                <span className="text-[11px] text-slate-400 mt-1 block">
                  * تُنسخ هذه القيمة تلقائياً إلى الطلب وقت استلام الميكانيكي للسيارة (at_mechanic).
                </span>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  أجرة السحب الافتراضية ذهاباً وإياباً (شيكل)
                </label>
                <input
                  type="number"
                  name="default_tow_fee"
                  defaultValue={settings.default_tow_fee}
                  required
                  min="0"
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm font-bold outline-none focus:ring-2 focus:ring-brand-500"
                />
                <span className="text-[11px] text-slate-400 mt-1 block">
                  * تظهر للزبون في صفحة حجز الخدمة، وتدفع كاش لسائق الونش عند الاستلام.
                </span>
              </div>
            </div>
          </div>

          {/* 2. بيانات التواصل والدعم */}
          <div className="space-y-4 pt-4 border-t border-slate-100">
            <h2 className="text-sm font-extrabold text-slate-900 flex items-center gap-2 border-b border-slate-100 pb-2">
              <Phone className="w-4 h-4 text-brand-600" />
              <span>بيانات الاتصال وشروط الخدمة</span>
            </h2>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                رقم هاتف الدعم الفني والطوارئ
              </label>
              <input
                type="text"
                name="support_phone"
                defaultValue={settings.support_phone}
                required
                className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm outline-none focus:ring-2 focus:ring-brand-500 text-left font-mono"
                dir="ltr"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                نص شروط الخدمة والمسؤولية
              </label>
              <textarea
                name="terms_text"
                defaultValue={settings.terms_text}
                rows={4}
                required
                className="w-full px-4 py-3 rounded-xl border border-slate-300 text-xs leading-relaxed outline-none focus:ring-2 focus:ring-brand-500"
              />
              <span className="text-[11px] text-slate-400 mt-1 block">
                * يظهر هذا النص للمستخدمين في صفحة الشروط وعند تقديم الطلب.
              </span>
            </div>
          </div>

          <button
            type="submit"
            className="px-6 py-3 rounded-xl bg-brand-600 hover:bg-brand-700 text-white font-bold text-xs shadow-md transition flex items-center gap-2 cursor-pointer"
          >
            <Save className="w-4 h-4" />
            <span>حفظ الإعدادات المحدثة</span>
          </button>
        </form>
      </div>
    </div>
  );
}
