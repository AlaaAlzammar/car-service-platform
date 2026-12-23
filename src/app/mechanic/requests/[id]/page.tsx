// src/app/mechanic/requests/[id]/page.tsx
'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  Wrench,
  Car,
  Clock,
  DollarSign,
  CheckCircle,
  AlertCircle,
  Phone,
  FileText,
  Loader2,
  ArrowRight,
} from 'lucide-react';
import {
  mechanicReceiveCarAction,
  mechanicSubmitQuoteAction,
  mechanicFinalizeRepairAction,
} from '@/app/actions/mechanic';
import { STATUS_LABELS_AR } from '@/lib/state-machine';
import { ServiceRequest } from '@/types/database';

export default function MechanicRequestDetailPage({ params }: { params: { id: string } }) {
  const router = useRouter();
  const [request, setRequest] = useState<ServiceRequest | null>(null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // فورم التسعير المبدئي
  const [quotePrice, setQuotePrice] = useState<string>('');
  const [quoteNotes, setQuoteNotes] = useState<string>('');

  // فورم الإنهاء والسعر النهائي
  const [finalPrice, setFinalPrice] = useState<string>('');
  const [finalNotes, setFinalNotes] = useState<string>('');

  const fetchRequest = async () => {
    try {
      const res = await fetch(`/api/admin/requests/${params.id}`);
      if (res.ok) {
        const data = await res.json();
        setRequest(data.request);
        if (data.request?.estimated_repair_price) {
          setFinalPrice(data.request.estimated_repair_price.toString());
        }
      }
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRequest();
  }, [params.id]);

  // 1. استلام السيارة في الورشة
  const handleReceiveCar = async () => {
    if (!request) return;
    if (!confirm('هل تؤكد وصول السيارة لورشتكم الآن؟')) return;
    setActionLoading(true);
    setError(null);
    try {
      const res = await mechanicReceiveCarAction(request.id, request.mechanic_id || 'mech-1');
      if (res.success) {
        await fetchRequest();
      } else {
        setError(res.error || 'فشل التحديث');
      }
    } catch (err: any) {
      setError(err.message);
    } finally {
      setActionLoading(false);
    }
  };

  // 2. إرسال السعر المتوقع
  const handleSubmitQuote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!request || !quotePrice) return;
    setActionLoading(true);
    setError(null);
    try {
      const res = await mechanicSubmitQuoteAction(request.id, Number(quotePrice), quoteNotes);
      if (res.success) {
        await fetchRequest();
      } else {
        setError(res.error || 'فشل إرسال التسعيرة');
      }
    } catch (err: any) {
      setError(err.message);
    } finally {
      setActionLoading(false);
    }
  };

  // 3. إنهاء الإصلاح وتأكيد الجاهزية
  const handleFinalize = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!request || !finalPrice) return;
    if (!confirm('هل تم الانتهاء من كافة أعمال الصيانة وفحص السيارة؟')) return;
    setActionLoading(true);
    setError(null);
    try {
      const res = await mechanicFinalizeRepairAction(request.id, Number(finalPrice), finalNotes);
      if (res.success) {
        await fetchRequest();
      } else {
        setError(res.error || 'فشل إتمام الإصلاح');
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
        <span className="text-sm font-bold text-slate-600">جاري تحميل ملف السيارة...</span>
      </div>
    );
  }

  if (!request) {
    return (
      <div className="max-w-md mx-auto my-12 p-6 bg-white rounded-2xl border text-center">
        <AlertCircle className="w-12 h-12 text-rose-500 mx-auto mb-2" />
        <h2 className="text-base font-bold text-slate-900">لم يتم العثور على الطلب</h2>
        <Link href="/mechanic" className="text-xs text-brand-600 font-bold underline mt-4 block">
          العودة للوحة الورشة
        </Link>
      </div>
    );
  }

  // قاعدة الخصوصية: لا يرى الميكانيكي هاتف الزبون إلا بعد tow_to_mechanic
  const canSeeCustomerContact = request.status !== 'new' && request.status !== 'confirmed';

  return (
    <div className="max-w-2xl mx-auto px-4 py-8 space-y-6">
      <div className="flex items-center justify-between">
        <Link
          href="/mechanic"
          className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 hover:text-slate-900 bg-white px-3 py-1.5 rounded-xl border border-slate-200 transition"
        >
          <ArrowRight className="w-4 h-4" />
          <span>العودة لقائمة السيارات</span>
        </Link>
        <span className="text-xs font-bold px-3 py-1 rounded-full bg-slate-100 text-slate-700">
          طلب #{request.id.slice(0, 6)}
        </span>
      </div>

      {error && (
        <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 text-rose-600 flex-shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* تفاصيل السيارة والعطل */}
      <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm space-y-4">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div>
            <h1 className="text-xl font-black text-slate-900">
              {request.car_make} {request.car_model} {request.car_year ? `(${request.car_year})` : ''}
            </h1>
            {request.plate_number && (
              <span className="text-xs text-slate-500 font-mono">رقم اللوحة: {request.plate_number}</span>
            )}
          </div>
          <span className="text-xs font-bold px-3 py-1 rounded-full bg-brand-50 text-brand-700 border border-brand-200">
            {STATUS_LABELS_AR[request.status]}
          </span>
        </div>

        <div>
          <span className="text-xs text-slate-400 block mb-1">وصف العطل المبلغ عنه من الزبون:</span>
          <p className="text-sm text-slate-800 bg-slate-50 p-3.5 rounded-xl border border-slate-100 leading-relaxed">
            {request.problem_description}
          </p>
        </div>

        {canSeeCustomerContact && (
          <div className="p-3 bg-brand-50/60 rounded-xl border border-brand-200/60 flex items-center justify-between">
            <span className="text-xs text-brand-900 font-semibold">الزبون: {request.customer_name}</span>
            <a
              href={`tel:${request.customer_phone}`}
              className="inline-flex items-center gap-1 text-xs font-bold text-brand-700 hover:underline"
            >
              <Phone className="w-3.5 h-3.5" />
              <span>{request.customer_phone}</span>
            </a>
          </div>
        )}
      </div>

      {/* الإجراءات حسب الحالة */}
      <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm space-y-4">
        <h2 className="text-sm font-extrabold text-slate-900 flex items-center gap-2 border-b border-slate-100 pb-2">
          <Wrench className="w-4 h-4 text-brand-600" />
          <span>إجراءات الورشة</span>
        </h2>

        {/* 1. استلام السيارة */}
        {request.status === 'tow_to_mechanic' && (
          <div className="space-y-3">
            <p className="text-xs text-slate-600 leading-relaxed">
              وصلت سيارة الونش بالمركبة للورشة؟ اضغط لتأكيد الاستلام وتسجيل عمولة المنصة في الكشف.
            </p>
            <button
              onClick={handleReceiveCar}
              disabled={actionLoading}
              className="w-full py-3.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-bold text-sm shadow transition flex items-center justify-center gap-2 cursor-pointer"
            >
              {actionLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle className="w-4 h-4" />}
              <span>استلمت السيارة في الورشة</span>
            </button>
          </div>
        )}

        {/* 2. الفحص وإدخال السعر المتوقع */}
        {request.status === 'at_mechanic' && (
          <form onSubmit={handleSubmitQuote} className="space-y-4">
            <p className="text-xs text-slate-600">
              بعد فحص السيارة، أدخل السعر المتوقع للإصلاح ليتم إرساله للزبون للموافقة عليه.
            </p>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                السعر المتوقع للإصلاح (شيكل) <span className="text-rose-500">*</span>
              </label>
              <input
                type="number"
                min="1"
                required
                value={quotePrice}
                onChange={(e) => setQuotePrice(e.target.value)}
                placeholder="مثال: 350"
                className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm outline-none focus:ring-2 focus:ring-brand-500 font-bold"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">
                ملاحظات الفحص وقطع الغيار المطلوبة (اختياري)
              </label>
              <textarea
                value={quoteNotes}
                onChange={(e) => setQuoteNotes(e.target.value)}
                rows={2}
                placeholder="مثال: يتطلب تغيير طرمبة البنزين وفحص البواجي"
                className="w-full px-4 py-2 rounded-xl border border-slate-300 text-xs outline-none focus:ring-2 focus:ring-brand-500"
              />
            </div>

            <button
              type="submit"
              disabled={actionLoading}
              className="w-full py-3.5 rounded-xl bg-brand-600 hover:bg-brand-700 text-white font-bold text-sm shadow transition flex items-center justify-center gap-2 cursor-pointer"
            >
              {actionLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <DollarSign className="w-4 h-4" />}
              <span>إرسال السعر المتوقع للزبون</span>
            </button>
          </form>
        )}

        {/* 3. بانتظار موافقة الزبون */}
        {request.status === 'quote_given' && (
          <div className="p-4 bg-amber-50 rounded-2xl border border-amber-200 text-amber-900 text-xs">
            <p className="font-bold mb-1">تم إرسال السعر المتوقع ({request.estimated_repair_price} ₪)</p>
            <p>السيارة بانتظار موافقة الزبون عبر رابط التتبع الخاص به قبل البدء في أعمال الفك والإصلاح.</p>
          </div>
        )}

        {/* 4. جاري الإصلاح -> زر جاهزة وإدخال السعر النهائي */}
        {request.status === 'in_repair' && (
          <form onSubmit={handleFinalize} className="space-y-4">
            <div className="p-3 bg-emerald-50 rounded-xl border border-emerald-200 text-emerald-900 text-xs">
              الزبون وافق على البدء بالإصلاح! باشر العمل وعند الانتهاء أدخل السعر النهائي.
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                السعر النهائي للإصلاح (شيكل) <span className="text-rose-500">*</span>
              </label>
              <input
                type="number"
                min="1"
                required
                value={finalPrice}
                onChange={(e) => setFinalPrice(e.target.value)}
                placeholder="400"
                className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm outline-none focus:ring-2 focus:ring-brand-500 font-bold"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">
                ملاحظات الصيانة المنجزة للزبون
              </label>
              <textarea
                value={finalNotes}
                onChange={(e) => setFinalNotes(e.target.value)}
                rows={2}
                placeholder="مثال: تم تبديل القطع التالفة وتجربة السيارة لمدة نصف ساعة"
                className="w-full px-4 py-2 rounded-xl border border-slate-300 text-xs outline-none focus:ring-2 focus:ring-brand-500"
              />
            </div>

            <button
              type="submit"
              disabled={actionLoading}
              className="w-full py-3.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm shadow transition flex items-center justify-center gap-2 cursor-pointer"
            >
              {actionLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle className="w-4 h-4" />}
              <span>جاهزة للإرجاع وإبلاغ ونش السحب</span>
            </button>
          </form>
        )}

        {/* 5. تم الإصلاح وجاهزة للإرجاع */}
        {['ready', 'tow_to_customer', 'delivered', 'completed'].includes(request.status) && (
          <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 text-xs text-slate-700 space-y-1">
            <p className="font-bold text-emerald-700">✓ تم إنجاز الصيانة في ورشتكم</p>
            <p>السعر النهائي المحصل: {request.final_repair_price || request.estimated_repair_price} ₪</p>
            <p>عمولة المنصة المسجلة: {request.commission_amount} ₪ ({request.commission_status === 'paid' ? 'مدفوعة' : 'مستحقة في الكشف'})</p>
          </div>
        )}
      </div>
    </div>
  );
}
