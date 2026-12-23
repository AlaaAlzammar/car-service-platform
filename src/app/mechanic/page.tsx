// src/app/mechanic/page.tsx
import Link from 'next/link';
import {
  Wrench,
  Car,
  Clock,
  CheckCircle,
  AlertCircle,
  FileText,
  DollarSign,
  ChevronLeft,
  ArrowRight,
} from 'lucide-react';
import { getAllRequests, getMechanics } from '@/lib/store';
import { STATUS_LABELS_AR } from '@/lib/state-machine';

export default async function MechanicDashboardPage() {
  const allRequests = await getAllRequests();
  const mechanics = await getMechanics();
  const defaultMechanic = mechanics[0]; // المعلم سامر (mech-1) كافتراضي

  // تصفية الطلبات المسندة لهذا الميكانيكي
  const assignedRequests = allRequests.filter(
    (r) => r.mechanic_id === defaultMechanic.id || !r.mechanic_id // لعرض الطلبات للتجربة
  );

  // تصنيف الطلبات حسب الحالات
  const incoming = assignedRequests.filter((r) => r.status === 'tow_to_mechanic');
  const needsQuote = assignedRequests.filter((r) => r.status === 'at_mechanic');
  const waitingApproval = assignedRequests.filter((r) => r.status === 'quote_given');
  const inRepair = assignedRequests.filter((r) => r.status === 'in_repair');
  const completed = assignedRequests.filter((r) => ['ready', 'tow_to_customer', 'delivered', 'completed'].includes(r.status));

  return (
    <div className="max-w-5xl mx-auto px-4 py-8 space-y-6">
      {/* 1. Header Bar */}
      <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-brand-50 text-brand-600 flex items-center justify-center">
            <Wrench className="w-6 h-6" />
          </div>
          <div>
            <span className="text-xs font-bold text-brand-600 block">لوحة تحكم الورشة المعتمدة</span>
            <h1 className="text-xl font-black text-slate-900">{defaultMechanic.shop_name}</h1>
            <p className="text-xs text-slate-400 mt-0.5">{defaultMechanic.owner_name} • {defaultMechanic.address}</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Link
            href="/mechanic/commissions"
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold transition"
          >
            <DollarSign className="w-4 h-4 text-emerald-600" />
            <span>كشف العمولات</span>
          </Link>
        </div>
      </div>

      {/* 2. الإحصائيات السريعة */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
          <span className="text-xs text-slate-500 font-semibold block mb-1">في الطريق للورشة</span>
          <span className="text-2xl font-black text-brand-600">{incoming.length}</span>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
          <span className="text-xs text-slate-500 font-semibold block mb-1">بحاجة لفحص وتسعير</span>
          <span className="text-2xl font-black text-amber-600">{needsQuote.length}</span>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
          <span className="text-xs text-slate-500 font-semibold block mb-1">قيد الإصلاح الفعلي</span>
          <span className="text-2xl font-black text-indigo-600">{inRepair.length}</span>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
          <span className="text-xs text-slate-500 font-semibold block mb-1">جاهزة للإرجاع أو مكتملة</span>
          <span className="text-2xl font-black text-emerald-600">{completed.length}</span>
        </div>
      </div>

      {/* 3. قائمة الطلبات التي تحتاج إجراء فوري (needs quote or in repair) */}
      <div className="space-y-4">
        <h2 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
          <Clock className="w-4 h-4 text-brand-600" />
          <span>السيارات الموجودة في الورشة حالياً ({needsQuote.length + waitingApproval.length + inRepair.length})</span>
        </h2>

        {needsQuote.length === 0 && waitingApproval.length === 0 && inRepair.length === 0 ? (
          <div className="bg-white p-8 rounded-2xl border border-slate-200 text-center text-slate-500 text-sm">
            لا توجد سيارات قيد الفحص أو الإصلاح في الورشة حالياً.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {[...needsQuote, ...waitingApproval, ...inRepair].map((req) => (
              <div
                key={req.id}
                className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm hover:border-brand-300 transition flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-slate-100 text-slate-700">
                      #{req.id.slice(0, 6)}
                    </span>
                    <span
                      className={`text-xs font-bold px-2.5 py-0.5 rounded-full ${
                        req.status === 'at_mechanic'
                          ? 'bg-amber-100 text-amber-800'
                          : req.status === 'quote_given'
                          ? 'bg-blue-100 text-blue-800'
                          : 'bg-emerald-100 text-emerald-800'
                      }`}
                    >
                      {STATUS_LABELS_AR[req.status]}
                    </span>
                  </div>

                  <h3 className="font-extrabold text-base text-slate-900 mb-1">
                    {req.car_make} {req.car_model} {req.car_year ? `(${req.car_year})` : ''}
                  </h3>
                  <p className="text-xs text-slate-500 line-clamp-2 mb-3">
                    العطل: {req.problem_description}
                  </p>
                </div>

                <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-600">
                    {req.estimated_repair_price ? `السعر المتوقع: ${req.estimated_repair_price} ₪` : 'بانتظار التسعير'}
                  </span>
                  <Link
                    href={`/mechanic/requests/${req.id}`}
                    className="inline-flex items-center gap-1 text-xs font-bold text-brand-600 hover:text-brand-800 bg-brand-50 px-3 py-1.5 rounded-lg transition"
                  >
                    <span>فتح المعاينة والإجراءات</span>
                    <ChevronLeft className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* 4. سيارات قادمة في الطريق (Incoming) */}
      {incoming.length > 0 && (
        <div className="space-y-3 pt-4 border-t border-slate-200">
          <h2 className="text-sm font-bold text-slate-800">سيارات قادمة مع ونش السحب ({incoming.length})</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {incoming.map((req) => (
              <div key={req.id} className="bg-white p-4 rounded-2xl border border-slate-200 flex items-center justify-between">
                <div>
                  <h4 className="font-bold text-sm text-slate-900">{req.car_make} {req.car_model}</h4>
                  <span className="text-xs text-slate-400">الونش استلم السيارة متجهاً إليكم</span>
                </div>
                <Link
                  href={`/mechanic/requests/${req.id}`}
                  className="px-3 py-1.5 rounded-lg bg-amber-50 text-amber-800 text-xs font-bold border border-amber-200"
                >
                  تأكيد وصولها للورشة
                </Link>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
