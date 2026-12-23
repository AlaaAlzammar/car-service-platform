// src/app/admin/page.tsx
import Link from 'next/link';
import {
  ShieldCheck,
  AlertTriangle,
  Clock,
  Car,
  Wrench,
  Truck,
  DollarSign,
  Star,
  Settings,
  ChevronLeft,
  CheckCircle,
} from 'lucide-react';
import { getAllRequests, getMechanics, getRatings } from '@/lib/store';
import { STATUS_LABELS_AR } from '@/lib/state-machine';

export default async function AdminDashboardPage() {
  const requests = await getAllRequests();
  const mechanics = await getMechanics();
  const ratings = await getRatings();

  // الطلبات الجديدة
  const newRequests = requests.filter((r) => r.status === 'new');

  // الطلبات الجارية
  const activeRequests = requests.filter(
    (r) => !['new', 'completed', 'cancelled'].includes(r.status)
  );

  // الطلبات المتأخرة (أكثر من 24 ساعة بنفس الحالة)
  const oneDayAgo = Date.now() - 24 * 60 * 60 * 1000;
  const delayedRequests = activeRequests.filter(
    (r) => new Date(r.updated_at).getTime() < oneDayAgo
  );

  // العمولات غير المدفوعة
  const unpaidCommissions = requests
    .filter((r) => r.commission_status !== 'paid' && r.commission_amount > 0)
    .reduce((sum, r) => sum + r.commission_amount, 0);

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 space-y-8">
      {/* 1. Header Bar */}
      <div className="bg-slate-900 text-white rounded-3xl p-6 sm:p-8 shadow-xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse"></span>
            <span className="text-xs font-bold text-slate-300">لوحة المشرف العام (صاحب المشروع)</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black">إدارة عمليات ونش وصيانة غزة</h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            متابعة الطلبات، تعيين الورش والونشات، التحصيل المالي، وتقييم الأداء
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Link
            href="/admin/settings"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold transition border border-slate-700"
          >
            <Settings className="w-4 h-4 text-brand-400" />
            <span>الإعدادات والعمولات</span>
          </Link>
          <Link
            href="/admin/commissions"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition shadow-sm"
          >
            <DollarSign className="w-4 h-4" />
            <span>كشف العمولات</span>
          </Link>
        </div>
      </div>

      {/* 2. مؤشرات الأداء الحيوية (Key Metrics) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* تنبيه الطلبات الجديدة */}
        <Link
          href="/admin/requests?status=new"
          className="bg-white p-5 rounded-2xl border-2 border-brand-200 shadow-sm hover:border-brand-500 transition block relative overflow-hidden"
        >
          {newRequests.length > 0 && (
            <span className="absolute top-3 left-3 flex h-3 w-3">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-3 w-3 bg-rose-500"></span>
            </span>
          )}
          <span className="text-xs font-bold text-slate-500 block mb-1">طلبات جديدة بانتظار التأكيد</span>
          <span className="text-3xl font-black text-brand-600">{newRequests.length}</span>
          <span className="text-[11px] text-brand-700 block mt-2 font-semibold">
            {newRequests.length > 0 ? '⚠️ يتطلب مراجعة وتعيين ورشة وونش' : 'لا توجد طلبات معلقة'}
          </span>
        </Link>

        {/* الطلبات الجارية */}
        <Link
          href="/admin/requests"
          className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm hover:border-slate-400 transition block"
        >
          <span className="text-xs font-bold text-slate-500 block mb-1">الطلبات الجارية حالياً</span>
          <span className="text-3xl font-black text-slate-900">{activeRequests.length}</span>
          <span className="text-[11px] text-slate-500 block mt-2">بين الونش والورشة والإرجاع</span>
        </Link>

        {/* الطلبات المتأخرة */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
          <span className="text-xs font-bold text-slate-500 block mb-1">متأخرة (&gt; 24 ساعة بنفس الحالة)</span>
          <span className="text-3xl font-black text-amber-600">{delayedRequests.length}</span>
          <span className="text-[11px] text-amber-700 block mt-2 font-semibold">
            {delayedRequests.length > 0 ? 'تتطلب متابعة مع الكراج أو السائق' : 'كل الطلبات تسير بالوقت الطبيعي'}
          </span>
        </div>

        {/* عمولات غير مدفوعة */}
        <Link
          href="/admin/commissions"
          className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm hover:border-emerald-400 transition block"
        >
          <span className="text-xs font-bold text-slate-500 block mb-1">عمولات المنصة غير المحصلة</span>
          <span className="text-3xl font-black text-emerald-600">{unpaidCommissions} ₪</span>
          <span className="text-[11px] text-emerald-700 block mt-2 font-semibold">مستحقة لدى الكراجات</span>
        </Link>
      </div>

      {/* 3. روابط الأقسام الإدارية السريعة */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <Link
          href="/admin/requests"
          className="p-4 bg-white rounded-2xl border border-slate-200 shadow-sm hover:bg-slate-50 transition flex items-center gap-3"
        >
          <div className="w-10 h-10 rounded-xl bg-brand-50 text-brand-600 flex items-center justify-center">
            <Car className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-bold text-xs text-slate-900">سجل الطلبات</h3>
            <span className="text-[11px] text-slate-400">{requests.length} طلب إجمالي</span>
          </div>
        </Link>

        <Link
          href="/admin/mechanics"
          className="p-4 bg-white rounded-2xl border border-slate-200 shadow-sm hover:bg-slate-50 transition flex items-center gap-3"
        >
          <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
            <Wrench className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-bold text-xs text-slate-900">الميكانيكيون</h3>
            <span className="text-[11px] text-slate-400">{mechanics.length} كراجات مسجلة</span>
          </div>
        </Link>

        <Link
          href="/admin/ratings"
          className="p-4 bg-white rounded-2xl border border-slate-200 shadow-sm hover:bg-slate-50 transition flex items-center gap-3"
        >
          <div className="w-10 h-10 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center">
            <Star className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-bold text-xs text-slate-900">التقييمات</h3>
            <span className="text-[11px] text-slate-400">{ratings.length} تقييم زبائن</span>
          </div>
        </Link>

        <Link
          href="/admin/commissions"
          className="p-4 bg-white rounded-2xl border border-slate-200 shadow-sm hover:bg-slate-50 transition flex items-center gap-3"
        >
          <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
            <DollarSign className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-bold text-xs text-slate-900">التحصيل المالي</h3>
            <span className="text-[11px] text-slate-400">تصدير CSV</span>
          </div>
        </Link>
      </div>

      {/* 4. أحدث الطلبات التي تتطلب انتباه المشرف */}
      <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm space-y-4">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <h2 className="text-base font-extrabold text-slate-900">أحدث الطلبات</h2>
          <Link href="/admin/requests" className="text-xs font-bold text-brand-600 hover:underline">
            عرض كل الطلبات ({requests.length}) ←
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-right text-xs">
            <thead>
              <tr className="border-b border-slate-100 text-slate-400 uppercase font-semibold">
                <th className="py-2.5 px-3">الطلب</th>
                <th className="py-2.5 px-3">الزبون</th>
                <th className="py-2.5 px-3">السيارة</th>
                <th className="py-2.5 px-3">العنوان</th>
                <th className="py-2.5 px-3">الحالة</th>
                <th className="py-2.5 px-3">إجراء</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {requests.slice(0, 6).map((req) => (
                <tr key={req.id} className="hover:bg-slate-50 transition">
                  <td className="py-3 px-3 font-mono font-bold text-slate-800">#{req.id.slice(0, 6)}</td>
                  <td className="py-3 px-3">
                    <p className="font-bold text-slate-900">{req.customer_name}</p>
                    <span className="text-[11px] text-slate-500" dir="ltr">{req.customer_phone}</span>
                  </td>
                  <td className="py-3 px-3 font-medium text-slate-800">
                    {req.car_make} {req.car_model}
                  </td>
                  <td className="py-3 px-3 text-slate-500 max-w-[180px] truncate">
                    {req.pickup_address}
                  </td>
                  <td className="py-3 px-3">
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
                  <td className="py-3 px-3">
                    <Link
                      href={`/admin/requests/${req.id}`}
                      className="px-3 py-1 rounded-lg bg-brand-50 hover:bg-brand-100 text-brand-700 font-bold transition"
                    >
                      إدارة
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
