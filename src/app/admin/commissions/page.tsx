// src/app/admin/commissions/page.tsx
'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { DollarSign, Download, ArrowRight, CheckCircle, Clock } from 'lucide-react';
import { ServiceRequest, Mechanic } from '@/types/database';

export default function AdminCommissionsPage() {
  const [requests, setRequests] = useState<ServiceRequest[]>([]);
  const [mechanics, setMechanics] = useState<Mechanic[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/admin/commissions')
      .then((r) => r.json())
      .then((data) => {
        setRequests(data.requests || []);
        setMechanics(data.mechanics || []);
      })
      .finally(() => setLoading(false));
  }, []);

  // تصدير CSV
  const handleExportCSV = () => {
    if (requests.length === 0) {
      alert('لا توجد بيانات عمولات لتصديرها');
      return;
    }

    const headers = ['رقم الطلب', 'الميكانيكي', 'السيارة', 'تاريخ الطلب', 'مبلغ العمولة', 'حالة السداد'];
    const rows = requests
      .filter((r) => r.commission_amount > 0)
      .map((r) => {
        const mech = mechanics.find((m) => m.id === r.mechanic_id);
        return [
          r.id.slice(0, 8),
          mech?.shop_name || 'غير محدد',
          `${r.car_make} ${r.car_model}`,
          new Date(r.created_at).toLocaleDateString('ar-EG'),
          r.commission_amount,
          r.commission_status,
        ];
      });

    const csvContent =
      'data:text/csv;charset=utf-8,\uFEFF' +
      [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `commissions_report_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const commissionRequests = requests.filter((r) => r.commission_amount > 0);
  const totalCommission = commissionRequests.reduce((sum, r) => sum + r.commission_amount, 0);
  const paidCommission = commissionRequests
    .filter((r) => r.commission_status === 'paid')
    .reduce((sum, r) => sum + r.commission_amount, 0);
  const unpaidCommission = totalCommission - paidCommission;

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Link href="/admin" className="text-xs text-slate-400 hover:text-slate-600">لوحة المشرف</Link>
            <span className="text-xs text-slate-300">/</span>
            <span className="text-xs font-bold text-brand-600">التحصيل المالي والعمولات</span>
          </div>
          <h1 className="text-2xl font-black text-slate-900">كشف عمولات شبكة الميكانيكيين</h1>
        </div>

        <button
          onClick={handleExportCSV}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow transition cursor-pointer"
        >
          <Download className="w-4 h-4" />
          <span>تصدير كشف الحساب (CSV)</span>
        </button>
      </div>

      {/* بطاقات الإجمالي */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
          <span className="text-xs text-slate-500 font-semibold block mb-1">إجمالي العمولات المستحقة</span>
          <span className="text-3xl font-black text-slate-900">{totalCommission} ₪</span>
        </div>
        <div className="bg-amber-50 p-5 rounded-2xl border border-amber-200 shadow-sm">
          <span className="text-xs text-amber-800 font-semibold block mb-1">غير محصلة (مستحقة في الكشف)</span>
          <span className="text-3xl font-black text-amber-700">{unpaidCommission} ₪</span>
        </div>
        <div className="bg-emerald-50 p-5 rounded-2xl border border-emerald-200 shadow-sm">
          <span className="text-xs text-emerald-800 font-semibold block mb-1">تم تحصيلها وتوريدها</span>
          <span className="text-3xl font-black text-emerald-700">{paidCommission} ₪</span>
        </div>
      </div>

      {/* جدول كشف العمولات */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-right text-xs">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase font-bold">
                <th className="py-3 px-4">رقم الطلب</th>
                <th className="py-3 px-4">الميكانيكي</th>
                <th className="py-3 px-4">المركبة</th>
                <th className="py-3 px-4">تاريخ الاستلام</th>
                <th className="py-3 px-4">مبلغ العمولة</th>
                <th className="py-3 px-4">حالة السداد</th>
                <th className="py-3 px-4">إجراء</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {commissionRequests.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-slate-400">
                    لا توجد عمولات مسجلة حتى الآن.
                  </td>
                </tr>
              ) : (
                commissionRequests.map((r) => {
                  const mech = mechanics.find((m) => m.id === r.mechanic_id);
                  return (
                    <tr key={r.id} className="hover:bg-slate-50 transition">
                      <td className="py-3 px-4 font-mono font-bold text-slate-900">#{r.id.slice(0, 6)}</td>
                      <td className="py-3 px-4 font-bold text-slate-800">{mech?.shop_name || 'غير محدد'}</td>
                      <td className="py-3 px-4 text-slate-700">{r.car_make} {r.car_model}</td>
                      <td className="py-3 px-4 text-slate-500">{new Date(r.created_at).toLocaleDateString('ar-EG')}</td>
                      <td className="py-3 px-4 font-black text-slate-900">{r.commission_amount} ₪</td>
                      <td className="py-3 px-4">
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
                      <td className="py-3 px-4">
                        <Link
                          href={`/admin/requests/${r.id}`}
                          className="px-3 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold transition"
                        >
                          إدارة
                        </Link>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
