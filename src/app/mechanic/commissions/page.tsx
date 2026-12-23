// src/app/mechanic/commissions/page.tsx
import Link from 'next/link';
import { DollarSign, ArrowRight, CheckCircle2, Clock, Calendar } from 'lucide-react';
import { getAllRequests, getMechanics } from '@/lib/store';

export default async function MechanicCommissionsPage() {
  const allRequests = await getAllRequests();
  const mechanics = await getMechanics();
  const defaultMechanic = mechanics[0];

  // الطلبات التي استلمتها الورشة وبها عمولة مسجلة
  const mechanicOrders = allRequests.filter(
    (r) => (r.mechanic_id === defaultMechanic.id || !r.mechanic_id) && r.commission_amount > 0
  );

  const totalCommissions = mechanicOrders.reduce((sum, r) => sum + r.commission_amount, 0);
  const paidCommissions = mechanicOrders
    .filter((r) => r.commission_status === 'paid')
    .reduce((sum, r) => sum + r.commission_amount, 0);
  const unbilledCommissions = totalCommissions - paidCommissions;

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 space-y-6">
      <div className="flex items-center justify-between">
        <Link
          href="/mechanic"
          className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 hover:text-slate-900 bg-white px-3 py-1.5 rounded-xl border border-slate-200 transition"
        >
          <ArrowRight className="w-4 h-4" />
          <span>العودة للوحة التحكم</span>
        </Link>
        <span className="text-xs text-slate-400">كشف حساب الورشة (قراءة فقط)</span>
      </div>

      <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
            <DollarSign className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-xl font-black text-slate-900">كشف عمولات المنصة المستحقة</h1>
            <p className="text-xs text-slate-500">
              عمولة ثابتة تُستحق عن كل سيارة يتم استلامها في ورشتكم
            </p>
          </div>
        </div>

        {/* ملخص المبالغ */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
          <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200">
            <span className="text-xs text-slate-500 font-semibold block mb-1">إجمالي السيارات المستلمة</span>
            <span className="text-2xl font-black text-slate-900">{mechanicOrders.length} سيارات</span>
          </div>
          <div className="bg-amber-50 p-4 rounded-2xl border border-amber-200">
            <span className="text-xs text-amber-800 font-semibold block mb-1">العمولات المستحقة (غير مدفوعة)</span>
            <span className="text-2xl font-black text-amber-700">{unbilledCommissions} ₪</span>
          </div>
          <div className="bg-emerald-50 p-4 rounded-2xl border border-emerald-200">
            <span className="text-xs text-emerald-800 font-semibold block mb-1">العمولات المسددة للمنصة</span>
            <span className="text-2xl font-black text-emerald-700">{paidCommissions} ₪</span>
          </div>
        </div>

        {/* جدول الطلبات */}
        <div className="overflow-x-auto">
          <table className="w-full text-right text-xs">
            <thead>
              <tr className="border-b border-slate-200 text-slate-400 uppercase font-semibold">
                <th className="py-3 px-3">رقم الطلب</th>
                <th className="py-3 px-3">السيارة</th>
                <th className="py-3 px-3">تاريخ الاستلام</th>
                <th className="py-3 px-3">العمولة</th>
                <th className="py-3 px-3">حالة السداد</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {mechanicOrders.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-slate-400">
                    لا توجد عمولات مسجلة حتى الآن.
                  </td>
                </tr>
              ) : (
                mechanicOrders.map((r) => (
                  <tr key={r.id} className="hover:bg-slate-50 transition">
                    <td className="py-3 px-3 font-mono font-bold text-slate-800">#{r.id.slice(0, 6)}</td>
                    <td className="py-3 px-3 font-medium text-slate-800">{r.car_make} {r.car_model}</td>
                    <td className="py-3 px-3 text-slate-500">{new Date(r.created_at).toLocaleDateString('ar-EG')}</td>
                    <td className="py-3 px-3 font-black text-slate-900">{r.commission_amount} ₪</td>
                    <td className="py-3 px-3">
                      <span
                        className={`inline-block px-2.5 py-0.5 rounded-full font-bold ${
                          r.commission_status === 'paid'
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-amber-100 text-amber-800'
                        }`}
                      >
                        {r.commission_status === 'paid' ? 'مدفوعة ✓' : 'مستحقة'}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
