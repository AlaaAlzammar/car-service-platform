// src/app/track/[public_token]/page.tsx
'use client';

import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  Car,
  Wrench,
  Truck,
  CheckCircle,
  Clock,
  Phone,
  AlertCircle,
  XCircle,
  Star,
  RefreshCw,
  Loader2,
  DollarSign,
  Copy,
  Share2,
  Bookmark,
} from 'lucide-react';
import { approveQuoteAction, cancelCustomerOrderAction } from '@/app/actions/requests';
import { STATUS_LABELS_AR } from '@/lib/state-machine';
import { ServiceRequest, Mechanic, RequestEvent } from '@/types/database';

const TIMELINE_STEPS = [
  { key: 'new', label: 'وصل الطلب' },
  { key: 'confirmed', label: 'تم التأكيد والتعيين' },
  { key: 'tow_to_mechanic', label: 'الونش استلم السيارة' },
  { key: 'at_mechanic', label: 'في ورشة الصيانة' },
  { key: 'quote_given', label: 'تم الفحص والتسعير' },
  { key: 'in_repair', label: 'جاري الإصلاح' },
  { key: 'ready', label: 'تم الإصلاح بنجاح' },
  { key: 'tow_to_customer', label: 'الونش في طريق الإرجاع' },
  { key: 'delivered', label: 'تم التسليم لباب بيتك' },
  { key: 'completed', label: 'اكتمل الطلب والتقييم' },
];

export default function TrackOrderPage({ params }: { params: { public_token: string } }) {
  const router = useRouter();
  const [request, setRequest] = useState<ServiceRequest | null>(null);
  const [mechanic, setMechanic] = useState<Mechanic | null>(null);
  const [events, setEvents] = useState<RequestEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [cancelModalOpen, setCancelModalOpen] = useState(false);
  const [cancelReason, setCancelReason] = useState('');
  const [supportPhone, setSupportPhone] = useState<string | null>(null);
  const [loadError, setLoadError] = useState<'not_found' | 'network' | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const cancelReasonRef = useRef<HTMLTextAreaElement>(null);

  const fetchOrderData = async () => {
    try {
      const res = await fetch(`/api/track?token=${params.public_token}`);
      if (res.ok) {
        const data = await res.json();
        setRequest(data.request);
        setMechanic(data.mechanic);
        setEvents(data.events || []);
        setSupportPhone(data.support_phone || null);
        setLoadError(null);
      } else if (res.status === 404) {
        setLoadError('not_found');
      } else {
        setLoadError('network');
      }
    } catch (err) {
      console.error(err);
      setLoadError('network');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrderData();
    // تحديث تلقائي (Polling) كل 30 ثانية كما هو مطلوب في الوثيقة
    const interval = setInterval(fetchOrderData, 30000);
    return () => clearInterval(interval);
  }, [params.public_token]);

  // نافذة الإلغاء: التركيز على حقل السبب، والإغلاق بزر Escape
  useEffect(() => {
    if (!cancelModalOpen) return;
    cancelReasonRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setCancelModalOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [cancelModalOpen]);

  const trackingUrl = typeof window !== 'undefined' ? window.location.href : '';

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(trackingUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      setCopied(false);
    }
  };

  const handleShareLink = async () => {
    if (navigator.share) {
      try {
        await navigator.share({ title: 'رابط تتبع طلب سيارتي', url: trackingUrl });
      } catch {
        // أغلق المستخدم نافذة المشاركة
      }
    } else {
      handleCopyLink();
    }
  };

  const handleApproveQuote = async () => {
    if (!confirm('هل توافق على السعر التقديري وبدء الميكانيكي بأعمال الإصلاح؟')) return;
    setActionError(null);
    setActionLoading(true);
    try {
      const res = await approveQuoteAction(params.public_token);
      if (!res.success) setActionError(res.error || 'تعذر تسجيل موافقتك، حاول مرة أخرى أو اتصل بنا');
    } catch {
      setActionError('تعذر الاتصال بالخادم، تحقق من الإنترنت وحاول مرة أخرى');
    }
    await fetchOrderData();
    setActionLoading(false);
  };

  const handleCancelOrder = async () => {
    if (!cancelReason.trim()) return;
    setActionError(null);
    setActionLoading(true);
    try {
      const res = await cancelCustomerOrderAction(params.public_token, cancelReason);
      if (res.success) {
        setCancelModalOpen(false);
      } else {
        setActionError(res.error || 'تعذر إلغاء الطلب، حاول مرة أخرى أو اتصل بنا');
      }
    } catch {
      setActionError('تعذر الاتصال بالخادم، تحقق من الإنترنت وحاول مرة أخرى');
    }
    await fetchOrderData();
    setActionLoading(false);
  };

  if (loading) {
    return (
      <div className="min-h-[50vh] flex flex-col items-center justify-center gap-3">
        <Loader2 className="w-8 h-8 text-brand-600 animate-spin" />
        <span className="text-sm font-semibold text-slate-600">جاري تحميل بيانات تتبع السيارة...</span>
      </div>
    );
  }

  if (!request && loadError === 'network') {
    return (
      <div className="max-w-md mx-auto my-16 p-8 bg-white rounded-3xl border border-slate-200 text-center">
        <AlertCircle className="w-12 h-12 text-amber-500 mx-auto mb-3" />
        <h2 className="text-lg font-bold text-slate-900 mb-2">تعذر تحميل بيانات الطلب</h2>
        <p className="text-sm text-slate-500 mb-6">تحقق من اتصالك بالإنترنت ثم حاول مرة أخرى. رابطك ما زال صالحاً.</p>
        <button
          onClick={() => {
            setLoading(true);
            fetchOrderData();
          }}
          className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-700 text-white font-bold text-sm transition"
        >
          <RefreshCw className="w-4 h-4" />
          <span>إعادة المحاولة</span>
        </button>
      </div>
    );
  }

  if (!request) {
    return (
      <div className="max-w-md mx-auto my-16 p-8 bg-white rounded-3xl border border-slate-200 text-center">
        <XCircle className="w-12 h-12 text-rose-500 mx-auto mb-3" />
        <h2 className="text-lg font-bold text-slate-900 mb-2">رابط التتبع غير صالح</h2>
        <p className="text-sm text-slate-500 mb-6">تأكد من صحة الرابط أو تواصل مع الدعم الفني.</p>
        <Link href="/" className="px-6 py-2.5 rounded-xl bg-brand-600 text-white font-bold text-sm">
          العودة للرئيسية
        </Link>
      </div>
    );
  }

  const currentStepIndex = TIMELINE_STEPS.findIndex((s) => s.key === request.status);
  const isCancelled = request.status === 'cancelled';

  return (
    <div className="max-w-3xl mx-auto px-4 py-8 space-y-6">
      {/* 1. Header Card */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 sm:p-8">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-6 border-b border-slate-100">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="text-xs font-bold px-3 py-1 rounded-full bg-brand-100 text-brand-800">
                رقم الطلب: #{request.id.slice(0, 8)}
              </span>
              <span className="text-xs text-slate-400">تحديث تلقائي كل 30 ثانية</span>
            </div>
            <h1 className="text-2xl font-black text-slate-900">
              {request.car_make} {request.car_model} {request.car_year ? `(${request.car_year})` : ''}
            </h1>
            <p className="text-xs text-slate-500 mt-1">
              العنوان المسجل: {request.pickup_address}
            </p>
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto">
            <button
              onClick={fetchOrderData}
              className="p-2.5 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 transition"
              title="تحديث يدوي"
              aria-label="تحديث حالة الطلب"
            >
              <RefreshCw className="w-4 h-4" />
            </button>

            {request.status === 'new' && (
              <button
                onClick={() => setCancelModalOpen(true)}
                className="px-3 py-2 rounded-xl border border-rose-200 text-rose-600 hover:bg-rose-50 text-xs font-bold transition"
              >
                إلغاء الطلب
              </button>
            )}
          </div>
        </div>

        {/* خطأ من آخر إجراء (موافقة أو إلغاء) */}
        {actionError && !cancelModalOpen && (
          <div role="alert" className="mt-6 p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-sm flex items-start gap-3">
            <AlertCircle className="w-5 h-5 flex-shrink-0 text-rose-600 mt-0.5" />
            <span>{actionError}</span>
          </div>
        )}

        {/* تم استلام الطلب: ماذا بعد، واحفظ الرابط */}
        {request.status === 'new' && (
          <div className="mt-6 p-4 rounded-2xl bg-brand-50 border border-brand-200 text-brand-950 space-y-3">
            <div className="flex items-start gap-3">
              <CheckCircle className="w-6 h-6 text-brand-600 flex-shrink-0" />
              <div>
                <p className="font-bold text-sm">تم استلام طلبك بنجاح</p>
                <p className="text-xs text-brand-800 mt-1 leading-relaxed">
                  سيتصل بك المشرف على رقم {request.customer_phone} لتأكيد الموعد وإرسال الونش.
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3 pt-3 border-t border-brand-200/70">
              <Bookmark className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
              <p className="text-xs text-slate-700 leading-relaxed">
                <span className="font-bold">احفظ هذا الرابط:</span> هو طريقك الوحيد لمتابعة سيارتك والموافقة على سعر
                الإصلاح، ولا يوجد حساب تسجيل دخول.
              </p>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={handleCopyLink}
                className="inline-flex items-center justify-center gap-1.5 min-h-11 px-3 rounded-xl bg-white border border-brand-200 text-brand-700 hover:bg-brand-100 text-xs font-bold transition"
              >
                {copied ? <CheckCircle className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                <span aria-live="polite">{copied ? 'تم النسخ ✓' : 'نسخ الرابط'}</span>
              </button>
              <button
                onClick={handleShareLink}
                className="inline-flex items-center justify-center gap-1.5 min-h-11 px-3 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-xs font-bold transition"
              >
                <Share2 className="w-4 h-4" />
                <span>مشاركة لنفسي</span>
              </button>
            </div>
            {supportPhone && (
              <a
                href={`tel:${supportPhone}`}
                className="flex items-center justify-center gap-1.5 text-xs font-bold text-slate-600 hover:text-brand-700"
              >
                <Phone className="w-3.5 h-3.5" />
                <span>
                  استعجال أو استفسار؟ اتصل بنا: <span dir="ltr">{supportPhone}</span>
                </span>
              </a>
            )}
          </div>
        )}

        {/* تنبيه الحالة الملغاة */}
        {isCancelled && (
          <div className="mt-6 p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-sm flex items-start gap-3">
            <AlertCircle className="w-5 h-5 flex-shrink-0 text-rose-600 mt-0.5" />
            <div>
              <p className="font-bold">تم إلغاء هذا الطلب</p>
              {request.cancel_reason && <p className="text-xs mt-1 text-rose-700">السبب: {request.cancel_reason}</p>}
            </div>
          </div>
        )}

        {/* تنبيه التقييم عند الوصول إلى التسليم delivered */}
        {(request.status === 'delivered' || request.status === 'completed') && (
          <div className="mt-6 p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-900 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <CheckCircle className="w-6 h-6 text-emerald-600 flex-shrink-0" />
              <div>
                <p className="font-bold text-sm">تم تسليم السيارة لباب بيتك بنجاح!</p>
                <p className="text-xs text-emerald-700">شاركنا رأيك في خدمة الميكانيكي والونش.</p>
              </div>
            </div>
            {request.status === 'delivered' ? (
              <Link
                href={`/rate/${params.public_token}`}
                className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-sm transition"
              >
                تقييم الخدمة الآن
              </Link>
            ) : (
              <span className="text-xs font-bold text-emerald-700 bg-emerald-100 px-3 py-1 rounded-full">
                تم استلام التقييم ✓
              </span>
            )}
          </div>
        )}

        {/* 2. الخط الزمني لحالات الطلب (Timeline) */}
        {!isCancelled && (
          <div className="mt-8">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-6">مسار الطلب الحالي</h3>
            <div className="relative space-y-4">
              {TIMELINE_STEPS.map((step, idx) => {
                const isPassed = currentStepIndex > idx;
                const isCurrent = currentStepIndex === idx;

                return (
                  <div key={step.key} className="flex items-start gap-4 relative">
                    {/* الدائرة والمؤشر */}
                    <div className="flex flex-col items-center">
                      <div
                        className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold transition-colors ${
                          isCurrent
                            ? 'bg-brand-600 text-white ring-4 ring-brand-100'
                            : isPassed
                            ? 'bg-emerald-500 text-white'
                            : 'bg-slate-200 text-slate-500'
                        }`}
                      >
                        {isPassed ? '✓' : idx + 1}
                      </div>
                      {idx !== TIMELINE_STEPS.length - 1 && (
                        <div
                          className={`w-0.5 h-7 ${isPassed ? 'bg-emerald-400' : 'bg-slate-200'}`}
                        />
                      )}
                    </div>

                    {/* نص المرحلة */}
                    <div className="pt-0.5 flex-1">
                      <span
                        className={`text-sm ${
                          isCurrent
                            ? 'font-extrabold text-brand-700'
                            : isPassed
                            ? 'font-medium text-slate-700'
                            : 'text-slate-400'
                        }`}
                      >
                        {step.label}
                      </span>
                      {isCurrent && (
                        <span className="mr-2 text-[11px] bg-brand-50 text-brand-700 px-2 py-0.5 rounded-full border border-brand-200">
                          الحالة الآن
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* 3. صندوق السعر والموافقة على الفحص (Quote Action) */}
      {request.status === 'quote_given' && request.estimated_repair_price && (
        <div className="bg-amber-50 rounded-3xl border-2 border-amber-300 p-6 shadow-md text-amber-950">
          <div className="flex items-start justify-between gap-4 mb-4">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <DollarSign className="w-5 h-5 text-amber-600" />
                <h3 className="font-extrabold text-lg">وصل تقدير سعر الإصلاح من الميكانيكي</h3>
              </div>
              <p className="text-xs text-amber-800">
                قام الميكانيكي بمعاينة وفحص السيارة، وبانتظار موافقتك لبدء الصيانة.
              </p>
            </div>
            <div className="text-right">
              <span className="text-xs text-amber-700 block">التكلفة المتوقعة</span>
              <span className="text-2xl font-black text-amber-900">{request.estimated_repair_price} ₪</span>
            </div>
          </div>

          <button
            onClick={handleApproveQuote}
            disabled={actionLoading}
            className="w-full py-3.5 rounded-2xl bg-amber-600 hover:bg-amber-700 text-white font-extrabold text-sm shadow transition flex items-center justify-center gap-2 cursor-pointer"
          >
            {actionLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle className="w-4 h-4" />}
            <span>موافقة على السعر والبدء بالإصلاح</span>
          </button>

          {supportPhone && (
            <a
              href={`tel:${supportPhone}`}
              className="mt-3 flex items-center justify-center gap-1.5 min-h-11 rounded-2xl border border-amber-300 bg-white/60 hover:bg-white text-amber-900 text-xs font-bold transition"
            >
              <Phone className="w-4 h-4" />
              <span>
                غير موافق على السعر أو عندك سؤال؟ اتصل بنا: <span dir="ltr">{supportPhone}</span>
              </span>
            </a>
          )}
        </div>
      )}

      {/* 4. تفاصيل الميكانيكي المسند (إذا تم التعيين) */}
      {mechanic && (
        <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm">
          <h3 className="text-sm font-bold text-slate-800 mb-3 flex items-center gap-2">
            <Wrench className="w-4 h-4 text-brand-600" />
            <span>كراج الصيانة المعتمد لسيارتك</span>
          </h3>

          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <div>
              <h4 className="font-extrabold text-base text-slate-900">{mechanic.shop_name}</h4>
              <p className="text-xs text-slate-500">{mechanic.address}</p>
            </div>
            <a
              href={`tel:${mechanic.phone}`}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold transition"
            >
              <Phone className="w-3.5 h-3.5 text-brand-600" />
              <span>{mechanic.phone}</span>
            </a>
          </div>
        </div>
      )}

      {/* مودال إلغاء الطلب */}
      {cancelModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) setCancelModalOpen(false);
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="cancel-dialog-title"
            className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl"
          >
            <h3 id="cancel-dialog-title" className="text-base font-bold text-slate-900 mb-2">تأكيد إلغاء الطلب</h3>
            <p className="text-xs text-slate-500 mb-4">
              يمكنك إلغاء الطلب طالما لم يتم تعيين ونش السحب والميكانيكي بعد.
            </p>

            {actionError && (
              <p role="alert" className="mb-3 text-xs text-rose-700 flex items-start gap-1.5">
                <AlertCircle className="w-4 h-4 flex-shrink-0" />
                <span>{actionError}</span>
              </p>
            )}

            <label htmlFor="cancel-reason" className="sr-only">سبب الإلغاء</label>
            <textarea
              id="cancel-reason"
              ref={cancelReasonRef}
              value={cancelReason}
              onChange={(e) => setCancelReason(e.target.value)}
              placeholder="يرجى ذكر سبب الإلغاء..."
              rows={3}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm outline-none focus:ring-2 focus:ring-rose-500 mb-4"
            />

            <div className="flex items-center gap-2 justify-end">
              <button
                onClick={() => setCancelModalOpen(false)}
                className="px-4 py-2 rounded-xl text-slate-600 hover:bg-slate-100 text-xs font-bold"
              >
                تراجع
              </button>
              <button
                onClick={handleCancelOrder}
                disabled={actionLoading || !cancelReason.trim()}
                className="px-5 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold transition disabled:opacity-50"
              >
                {actionLoading ? 'جاري الإلغاء...' : 'تأكيد الإلغاء'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
