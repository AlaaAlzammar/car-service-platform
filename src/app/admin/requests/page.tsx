// src/app/admin/requests/page.tsx
import Link from 'next/link';
import { Car, Search, Filter, ArrowRight } from 'lucide-react';
import { getAllRequests } from '@/lib/store';
import { STATUS_LABELS_AR } from '@/lib/state-machine';

export default async function AdminRequestsListPage({
  searchParams,
}: {
  searchParams: { status?: string; q?: string };
}) {
  const allRequests = await getAllRequests();

  const filteredRequests = allRequests.filter((req) => {
    if (searchParams.status && req.status !== searchParams.status) return false;
    if (searchParams.q) {
      const q = searchParams.q.toLowerCase();
      const matchName = req.customer_name.toLowerCase().includes(q);
      const matchPhone = req.customer_phone.includes(q);
      const matchCar = `${req.car_make} ${req.car_model}`.toLowerCase().includes(q);
      if (!matchName && !matchPhone && !matchCar) return false;
    }
    return true;
  });

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Link href="/admin" className="text-xs text-slate-400 hover:text-slate-600">لوحة المشرف</Link>
            <span className="text-xs text-slate-300">/</span>
            <span className="text-xs font-bold text-brand-600">سجل الطلبات</span>
          </div>
          <h1 className="text-2xl font-black text-slate-900">إدارة طلبات الصيانة والسحب</h1>
        </div>

        <Link
          href="/request"
          target="_blank"
          className="px-4 py-2 rounded-xl bg-brand-600 hover:bg-brand-700 text-white font-bold text-xs shadow transition"
        >
          + حجز طلب جديد للزبون
        </Link>
      </div>

      {/* شريط الفلترة والبحث */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex flex-col sm:flex-row gap-3">
        <form className="flex-1 flex gap-2">
          <input
            type="text"
            name="q"
            defaultValue={searchParams.q || ''}
            placeholder="بحث برقم الهاتف، اسم الزبون، أو نوع السيارة..."
            className="w-full px-4 py-2 rounded-xl border border-slate-200 text-xs outline-none focus:ring-2 focus:ring-brand-500"
          />
          <button
            type="submit"
            className="px-4 py-2 rounded-xl bg-slate-900 text-white font-bold text-xs"
          >
            بحث
          </button>
        </form>

        <div className="flex items-center gap-2 overflow-x-auto pb-1 sm:pb-0">
          <Link
            href="/admin/requests"
            className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition ${
              !searchParams.status ? 'bg-brand-600 text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            الكل ({allRequests.length})
          </Link>
          <Link
            href="/admin/requests?status=new"
            className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition ${
              searchParams.status === 'new' ? 'bg-rose-600 text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            جديدة ({allRequests.filter((r) => r.status === 'new').length})
          </Link>
          <Link
            href="/admin/requests?status=in_repair"
            className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition ${
              searchParams.status === 'in_repair' ? 'bg-amber-600 text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            قيد الصيانة ({allRequests.filter((r) => r.status === 'in_repair').length})
          </Link>
          <Link
            href="/admin/requests?status=completed"
            className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition ${
              searchParams.status === 'completed' ? 'bg-emerald-600 text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            مكتملة ({allRequests.filter((r) => r.status === 'completed').length})
          </Link>
        </div>
      </div>

      {/* جدول الطلبات */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-right text-xs">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase font-bold">
                <th className="py-3 px-4">رقم الطلب</th>
                <th className="py-3 px-4">الزبون والهاتف</th>
                <th className="py-3 px-4">السيارة والعنوان</th>
                <th className="py-3 px-4">أجرة السحب</th>
                <th className="py-3 px-4">تكلفة الإصلاح</th>
                <th className="py-3 px-4">الحالة الحالية</th>
                <th className="py-3 px-4">إجراء</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredRequests.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-slate-400">
                    لا توجد طلبات مطابقة للمعايير المحددة.
                  </td>
                </tr>
              ) : (
                filteredRequests.map((req) => (
                  <tr key={req.id} className="hover:bg-slate-50 transition">
                    <td className="py-3.5 px-4 font-mono font-bold text-slate-900">#{req.id.slice(0, 6)}</td>
                    <td className="py-3.5 px-4">
                      <p className="font-bold text-slate-900">{req.customer_name}</p>
                      <span className="text-[11px] text-slate-500" dir="ltr">{req.customer_phone}</span>
                    </td>
                    <td className="py-3.5 px-4">
                      <p className="font-medium text-slate-800">{req.car_make} {req.car_model}</p>
                      <p className="text-[11px] text-slate-400 max-w-[200px] truncate">{req.pickup_address}</p>
                    </td>
                    <td className="py-3.5 px-4 font-bold text-slate-800">
                      {req.tow_fee_total} ₪
                      <span className="block text-[10px] text-slate-400">
                        {req.tow_fee_paid ? 'مدفوعة ✓' : 'غير مدفوعة'}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 font-bold text-slate-800">
                      {req.final_repair_price ? `${req.final_repair_price} ₪` : req.estimated_repair_price ? `${req.estimated_repair_price} ₪ (تقديري)` : '-'}
                    </td>
                    <td className="py-3.5 px-4">
                      <span
                        className={`inline-block px-2.5 py-0.5 rounded-full font-bold ${
                          req.status === 'new'
                            ? 'bg-rose-100 text-rose-800'
                            : req.status === 'confirmed'
                            ? 'bg-amber-100 text-amber-800'
                            : req.status === 'completed'
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-brand-100 text-brand-800'
                        }`}
                      >
                        {STATUS_LABELS_AR[req.status]}
                      </span>
                    </td>
                    <td className="py-3.5 px-4">
                      <Link
                        href={`/admin/requests/${req.id}`}
                        className="px-3 py-1.5 rounded-xl bg-brand-50 hover:bg-brand-100 text-brand-700 font-bold transition inline-block"
                      >
                        تفاصيل وتعيين
                      </Link>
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
