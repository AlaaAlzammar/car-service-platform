// src/app/driver/[driver_token]/page.tsx
'use client';

import { useEffect, useState } from 'react';
import {
  Truck,
  MapPin,
  Phone,
  Car,
  DollarSign,
  AlertCircle,
  CheckCircle2,
  Navigation,
  Loader2,
  ExternalLink,
} from 'lucide-react';
import { advanceDriverStepAction } from '@/app/actions/driver';
import { STATUS_LABELS_AR } from '@/lib/state-machine';
import { ServiceRequest, RequestStatus } from '@/types/database';

export default function DriverTaskPage({ params }: { params: { driver_token: string } }) {
  const [request, setRequest] = useState<ServiceRequest | null>(null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchTask = async () => {
    try {
      const res = await fetch(`/api/driver?token=${params.driver_token}`);
      if (res.ok) {
        const data = await res.json();
        setRequest(data.request);
      } else {
        setError('تعذر العثور على المهمة أو الرابط غير صالح');
      }
    } catch (err: any) {
      setError(err.message || 'خطأ في الاتصال');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTask();
  }, [params.driver_token]);

  const handleAdvanceStep = async (targetStatus: RequestStatus, confirmMsg: string) => {
    if (!confirm(confirmMsg)) return;
    setActionLoading(true);
    setError(null);
    try {
      const res = await advanceDriverStepAction(params.driver_token, targetStatus);
      if (res.success) {
        await fetchTask();
      } else {
        setError(res.error || 'فشل تحديث الحالة');
      }
    } catch (err: any) {
      setError(err.message);
    } finally {
      setActionLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-[50vh] flex flex-col items-center justify-center gap-3">
        <Loader2 className="w-8 h-8 text-brand-600 animate-spin" />
        <span className="text-sm font-bold text-slate-600">جاري فتح تفاصيل مهمة الونش...</span>
      </div>
    );
  }

  if (!request) {
    return (
      <div className="max-w-md mx-auto my-12 p-6 bg-white rounded-3xl border border-slate-200 text-center">
        <AlertCircle className="w-12 h-12 text-rose-500 mx-auto mb-3" />
        <h2 className="text-lg font-bold text-slate-900 mb-1">الرابط السحري غير صالح</h2>
        <p className="text-xs text-slate-500">يرجى التأكد من الرابط المرسل عبر واتساب أو مراجعة المشرف.</p>
      </div>
    );
  }

  // رابط خرائط جوجل للعنوان أو الإحداثيات
  const googleMapsUrl =
    request.pickup_lat && request.pickup_lng
      ? `https://maps.google.com/?q=${request.pickup_lat},${request.pickup_lng}`
      : `https://maps.google.com/?q=${encodeURIComponent('غزة ' + request.pickup_address)}`;

  return (
    <div className="max-w-lg mx-auto px-4 py-6 space-y-5">
      {/* 1. Header Card */}
      <div className="bg-slate-900 text-white rounded-3xl p-6 shadow-lg">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 rounded-xl bg-brand-500 flex items-center justify-center text-white">
              <Truck className="w-6 h-6" />
            </div>
            <div>
              <span className="text-[11px] font-bold text-brand-300 block">بوابة سائق السحب (ونش)</span>
              <h1 className="text-lg font-black leading-tight">مهمة سحب سيارة #{request.id.slice(0, 6)}</h1>
            </div>
          </div>
          <span className="text-xs font-bold px-3 py-1 rounded-full bg-slate-800 text-slate-200 border border-slate-700">
            {STATUS_LABELS_AR[request.status]}
          </span>
        </div>

        {/* المبلغ المطلوب تحصيله كاش */}
        <div className="bg-brand-950/80 rounded-2xl p-4 border border-brand-800/60 flex items-center justify-between">
          <div>
            <span className="text-xs text-brand-200 block">المطلوب تحصيله كاش من الزبون</span>
            <span className="text-xs text-brand-300 font-semibold">(أجرة السحب ذهاباً وإياباً)</span>
          </div>
          <div className="text-right">
            <span className="text-2xl font-black text-amber-400">{request.tow_fee_total} ₪</span>
            <span className="text-[10px] block text-brand-200">
              {request.tow_fee_paid ? 'تم التحصيل ✓' : 'لم تُدفع بعد'}
            </span>
          </div>
        </div>
      </div>

      {error && (
        <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-sm flex items-start gap-2">
          <AlertCircle className="w-5 h-5 flex-shrink-0 text-rose-600" />
          <span>{error}</span>
        </div>
      )}

      {/* 2. بيانات السيارة ومكان الاستلام */}
      <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm space-y-4">
        <h2 className="text-sm font-extrabold text-slate-800 flex items-center gap-2 border-b border-slate-100 pb-2">
          <Car className="w-4 h-4 text-brand-600" />
          <span>تفاصيل السيارة والزبون</span>
        </h2>

        <div>
          <span className="text-xs text-slate-400 block">السيارة:</span>
          <p className="text-base font-extrabold text-slate-900">
            {request.car_make} {request.car_model} {request.car_year ? `(${request.car_year})` : ''}
          </p>
          {request.plate_number && (
            <span className="text-xs bg-slate-100 text-slate-700 px-2 py-0.5 rounded font-mono inline-block mt-1">
              رقم اللوحة: {request.plate_number}
            </span>
          )}
        </div>

        <div className="pt-2">
          <span className="text-xs text-slate-400 block mb-1">عنوان الاستلام:</span>
          <p className="text-sm font-bold text-slate-800 leading-relaxed mb-3">
            {request.pickup_address}
          </p>
          {request.pickup_notes && (
            <p className="text-xs text-slate-500 bg-amber-50 p-2.5 rounded-xl border border-amber-200/60 mb-3">
              ملاحظة الزبون: {request.pickup_notes}
            </p>
          )}

          <div className="grid grid-cols-2 gap-2">
            <a
              href={googleMapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center gap-1.5 py-3 px-3 rounded-xl bg-brand-50 hover:bg-brand-100 text-brand-700 text-xs font-bold border border-brand-200 transition"
            >
              <Navigation className="w-4 h-4 text-brand-600" />
              <span>فتح الموقع بالخرائط</span>
              <ExternalLink className="w-3 h-3" />
            </a>

            <a
              href={`tel:${request.customer_phone}`}
              className="flex items-center justify-center gap-1.5 py-3 px-3 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-800 text-xs font-bold border border-emerald-200 transition"
            >
              <Phone className="w-4 h-4 text-emerald-600" />
              <span>اتصال بالزبون</span>
            </a>
          </div>
        </div>

        <div>
          <span className="text-xs text-slate-400 block">وصف العطل:</span>
          <p className="text-xs text-slate-700 bg-slate-50 p-3 rounded-xl border border-slate-100 mt-1">
            {request.problem_description}
          </p>
          <span className="text-[11px] text-slate-500 mt-1 block">
            {request.can_drive ? '✓ السيارة تستطيع السير لمسافة قصيرة' : '⚠️ السيارة لا تستطيع السير إطلاقاً'}
          </span>
        </div>
      </div>

      {/* 3. أزرار المراحل الكبيرة للسائق (Big Phase Buttons with Confirmations) */}
      <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm space-y-4">
        <h2 className="text-sm font-extrabold text-slate-800 flex items-center gap-2 border-b border-slate-100 pb-2">
          <CheckCircle2 className="w-4 h-4 text-brand-600" />
          <span>إجراءات الونش المطلوبة الآن</span>
        </h2>

        {/* المرحلة الأولى: عند الحالة confirmed -> تأكيد استلام السيارة وتحصيل الأجرة */}
        {request.status === 'confirmed' && (
          <button
            onClick={() =>
              handleAdvanceStep(
                'tow_to_mechanic',
                `هل تؤكد أنك استلمت السيارة من الزبون وحصلت مبلغ ${request.tow_fee_total} شيكل كاش؟`
              )
            }
            disabled={actionLoading}
            className="w-full py-4 rounded-2xl bg-brand-600 hover:bg-brand-700 text-white font-black text-base shadow-lg shadow-brand-500/25 flex items-center justify-center gap-2 cursor-pointer transition active:scale-95"
          >
            {actionLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Truck className="w-5 h-5" />}
            <span>استلمت السيارة ودفع الزبون أجرة السحب</span>
          </button>
        )}

        {/* المرحلة الثانية: عند الحالة tow_to_mechanic -> تأكيد التسليم للميكانيكي */}
        {request.status === 'tow_to_mechanic' && (
          <button
            onClick={() =>
              handleAdvanceStep('at_mechanic', 'هل تؤكد أنك سلمت السيارة لورشة الميكانيكي؟')
            }
            disabled={actionLoading}
            className="w-full py-4 rounded-2xl bg-amber-600 hover:bg-amber-700 text-white font-black text-base shadow-lg shadow-amber-500/25 flex items-center justify-center gap-2 cursor-pointer transition active:scale-95"
          >
            {actionLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : <CheckCircle2 className="w-5 h-5" />}
            <span>سلّمت السيارة للميكانيكي في الورشة</span>
          </button>
        )}

        {/* مرحلة الانتظار أثناء الفحص والإصلاح */}
        {['at_mechanic', 'quote_given', 'in_repair'].includes(request.status) && (
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 text-center text-slate-600 text-xs">
            السيارة حالياً قيد الفحص والصيانة في ورشة الميكانيكي. سيصلك إشعار فور جاهزيتها لإعادتها للزبون.
          </div>
        )}

        {/* المرحلة الثالثة: عند انتهاء الإصلاح ready -> استلام السيارة للإرجاع */}
        {request.status === 'ready' && (
          <button
            onClick={() =>
              handleAdvanceStep(
                'tow_to_customer',
                'هل تؤكد أنك استلمت السيارة بعد الإصلاح من الميكانيكي لنقلها للزبون؟'
              )
            }
            disabled={actionLoading}
            className="w-full py-4 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white font-black text-base shadow-lg shadow-indigo-500/25 flex items-center justify-center gap-2 cursor-pointer transition active:scale-95"
          >
            {actionLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Truck className="w-5 h-5" />}
            <span>استلمت السيارة من الميكانيكي لإرجاعها</span>
          </button>
        )}

        {/* المرحلة الرابعة: عند الحالة tow_to_customer -> تسليم للزبون */}
        {request.status === 'tow_to_customer' && (
          <button
            onClick={() =>
              handleAdvanceStep('delivered', 'هل تؤكد أنك سلمت السيارة بنجاح لباب بيت الزبون؟')
            }
            disabled={actionLoading}
            className="w-full py-4 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-black text-base shadow-lg shadow-emerald-500/25 flex items-center justify-center gap-2 cursor-pointer transition active:scale-95"
          >
            {actionLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : <CheckCircle2 className="w-5 h-5" />}
            <span>سلّمت السيارة لباب بيت الزبون</span>
          </button>
        )}

        {/* مكتمل */}
        {['delivered', 'completed'].includes(request.status) && (
          <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-center text-emerald-800 text-xs font-bold">
            تمت مهمة السحب والإرجاع بنجاح تام ✓ شكراً لجهودكم!
          </div>
        )}
      </div>
    </div>
  );
}
