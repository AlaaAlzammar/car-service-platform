// src/app/request/page.tsx
'use client';

import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  Car,
  Wrench,
  MapPin,
  Phone,
  User,
  AlertCircle,
  FileText,
  Navigation,
  Loader2,
  CheckCircle,
} from 'lucide-react';
import { submitOrderAction } from '@/app/actions/requests';

export default function RequestPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [coords, setCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [locating, setLocating] = useState(false);
  const [locationError, setLocationError] = useState<string | null>(null);
  const errorRef = useRef<HTMLDivElement>(null);

  // الخطأ يظهر أعلى النموذج: على الجوال يكون الزر في الأسفل، فننقل المستخدم إليه
  useEffect(() => {
    if (error && errorRef.current) {
      errorRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
      errorRef.current.focus({ preventScroll: true });
    }
  }, [error]);

  // جلب موقع الزبون عبر GPS
  const handleGetLocation = () => {
    if (!navigator.geolocation) {
      setLocationError('متصفحك لا يدعم تحديد الموقع، يرجى كتابة العنوان يدوياً');
      return;
    }
    setLocationError(null);
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setCoords({ lat: pos.coords.latitude, lng: pos.coords.longitude });
        setLocating(false);
      },
      (err) => {
        console.error(err);
        setLocationError(
          err.code === err.PERMISSION_DENIED
            ? 'لم تسمح بالوصول لموقعك، يرجى كتابة العنوان يدوياً'
            : 'تعذر جلب موقعك، يرجى كتابة العنوان يدوياً'
        );
        setLocating(false);
      },
      { timeout: 10000 }
    );
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    const formData = new FormData(e.currentTarget);
    if (coords) {
      formData.set('pickup_lat', coords.lat.toString());
      formData.set('pickup_lng', coords.lng.toString());
    }

    try {
      const res = await submitOrderAction(formData);
      if (res.success && res.public_token) {
        router.push(`/track/${res.public_token}`);
      } else {
        setError(res.error || 'حدث خطأ أثناء إرسال الطلب');
        setLoading(false);
      }
    } catch (err: any) {
      setError(err.message || 'فشل الاتصال بالخادم');
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      <div className="bg-white border-t-4 border-brand-600 p-5 sm:p-8">
        <div className="border-b border-slate-100 pb-5 mb-6 text-right">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-brand-50 text-brand-700 text-xs font-bold mb-2">
            <Car className="w-3.5 h-3.5" />
            <span>طلب سحب وصيانة سيارة - غزة</span>
          </div>
          <h1 className="text-2xl font-black text-slate-900">نموذج حجز ونش وكراج</h1>
          <p className="text-sm text-slate-500 mt-1">
            خطوة واحدة فقط بدون تسجيل حساب، وسيتواصل معك المشرف لتأكيد الموعد فوراً.
          </p>
        </div>

        {error && (
          <div
            ref={errorRef}
            role="alert"
            tabIndex={-1}
            className="mb-6 p-4 rounded-lg outline-none bg-rose-50 border border-rose-200 text-rose-800 text-sm flex items-start gap-3">
            <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5 text-rose-600" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* حقل المصيدة لمنع سبام البوت (Honeypot) */}
          <div className="hidden" aria-hidden="true">
            <label htmlFor="website_honeypot">Website</label>
            <input type="text" id="website_honeypot" name="website_honeypot" tabIndex={-1} autoComplete="off" />
          </div>

          {/* 1. بيانات التواصل */}
          <div className="space-y-4">
            <h2 className="text-sm font-bold text-slate-800 flex items-center gap-2">
              <User className="w-4 h-4 text-brand-600" />
              <span>معلوماتك الشخصية</span>
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="customer_name" className="block text-xs font-bold text-slate-700 mb-1">
                  الاسم الكامل <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  id="customer_name"
                  name="customer_name"
                  autoComplete="name"
                  required
                  placeholder="مثال: محمد سعيد"
                  className="w-full px-4 py-3 rounded-lg border border-slate-300 text-sm focus:ring-2 focus:ring-brand-500 focus:border-brand-500 outline-none transition"
                />
              </div>

              <div>
                <label htmlFor="customer_phone" className="block text-xs font-bold text-slate-700 mb-1">
                  رقم الهاتف (جوال أو وطنية) <span className="text-rose-500">*</span>
                </label>
                <input
                  type="tel"
                  id="customer_phone"
                  name="customer_phone"
                  autoComplete="tel"
                  inputMode="tel"
                  required
                  placeholder="0599123456"
                  dir="ltr"
                  className="w-full px-4 py-3 rounded-lg border border-slate-300 text-sm text-right focus:ring-2 focus:ring-brand-500 focus:border-brand-500 outline-none transition"
                />
              </div>
            </div>
          </div>

          {/* 2. عنوان الاستلام */}
          <div className="space-y-3 pt-4 border-t border-slate-100">
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-sm font-bold text-slate-800 flex items-center gap-2">
                <MapPin className="w-4 h-4 text-brand-600" />
                <label htmlFor="pickup_address">
                  مكان استلام السيارة (غزة ومحيطها) <span className="text-rose-500">*</span>
                </label>
              </h2>

              <button
                type="button"
                onClick={handleGetLocation}
                disabled={locating}
                className="inline-flex shrink-0 items-center gap-1.5 min-h-11 text-xs font-bold text-brand-600 hover:text-brand-800 bg-brand-50 px-3 py-2 rounded-lg border border-brand-200 transition disabled:opacity-70"
              >
                {locating ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Navigation className="w-3.5 h-3.5" />}
                <span>{coords ? 'تم تحديد الإحداثيات ✓' : 'استخدم موقعي الحالي'}</span>
              </button>
            </div>

            <input
              type="text"
              id="pickup_address"
              name="pickup_address"
              autoComplete="street-address"
              required
              placeholder="مثال: الرمال - قرب الجامعة الإسلامية - بجانب سوبرماركت الهدى"
              className="w-full px-4 py-3 rounded-lg border border-slate-300 text-sm focus:ring-2 focus:ring-brand-500 focus:border-brand-500 outline-none transition"
            />

            {locationError && (
              <p role="status" className="text-xs text-amber-700 flex items-center gap-1.5">
                <AlertCircle className="w-3.5 h-3.5 flex-shrink-0" />
                <span>{locationError}</span>
              </p>
            )}

            <div>
              <label htmlFor="pickup_notes" className="block text-xs font-medium text-slate-500 mb-1">
                ملاحظات إضافية لسائق الونش (اختياري)
              </label>
              <input
                type="text"
                id="pickup_notes"
                  name="pickup_notes"
                placeholder="مثال: الشارع ضيق قليلاً / العجال مقفلة"
                className="w-full px-4 py-2.5 rounded-lg border border-slate-200 text-xs focus:ring-2 focus:ring-brand-500 outline-none"
              />
            </div>
          </div>

          {/* 3. بيانات السيارة والعطل */}
          <div className="space-y-4 pt-4 border-t border-slate-100">
            <h2 className="text-sm font-bold text-slate-800 flex items-center gap-2">
              <Car className="w-4 h-4 text-brand-600" />
              <span>بيانات السيارة والعطل</span>
            </h2>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="col-span-1 sm:col-span-2">
                <label htmlFor="car_make" className="block text-xs font-bold text-slate-700 mb-1">
                  الشركة المصنعة <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  id="car_make"
                  name="car_make"
                  required
                  placeholder="مثال: هيونداي، سكودا"
                  className="w-full px-3 py-2.5 rounded-lg border border-slate-300 text-sm focus:ring-2 focus:ring-brand-500 outline-none"
                />
              </div>

              <div>
                <label htmlFor="car_model" className="block text-xs font-bold text-slate-700 mb-1">
                  الموديل <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  id="car_model"
                  name="car_model"
                  required
                  placeholder="أكسنت / أوكتافيا"
                  className="w-full px-3 py-2.5 rounded-lg border border-slate-300 text-sm focus:ring-2 focus:ring-brand-500 outline-none"
                />
              </div>

              <div>
                <label htmlFor="car_year" className="block text-xs font-medium text-slate-600 mb-1">
                  السنة (اختياري)
                </label>
                <input
                  type="number"
                  id="car_year"
                  name="car_year"
                  inputMode="numeric"
                  min="1980"
                  max="2027"
                  placeholder="2018"
                  className="w-full px-3 py-2.5 rounded-lg border border-slate-300 text-sm focus:ring-2 focus:ring-brand-500 outline-none"
                />
              </div>
            </div>

            <div>
              <label htmlFor="problem_description" className="block text-xs font-bold text-slate-700 mb-1">
                وصف العطل وما المشكلة التي تشكو منها؟ <span className="text-rose-500">*</span>
              </label>
              <textarea
                id="problem_description"
                  name="problem_description"
                required
                rows={3}
                placeholder="مثال: السيارة لا تدور عند التشغيل، ويظهر ضوء البطارية / خروج دخان أبيض من العادم"
                className="w-full px-4 py-3 rounded-lg border border-slate-300 text-sm focus:ring-2 focus:ring-brand-500 focus:border-brand-500 outline-none"
              ></textarea>
            </div>

            {/* هل السيارة تتحرك؟ */}
            <div className="flex items-center gap-3 p-3.5 bg-slate-50 rounded-lg border border-slate-200 text-sm">
              <input
                type="checkbox"
                id="can_drive"
                name="can_drive"
                value="true"
                className="w-4 h-4 rounded text-brand-600 focus:ring-brand-500 border-slate-300"
              />
              <label htmlFor="can_drive" className="text-xs sm:text-sm text-slate-700 font-semibold cursor-pointer">
                هل السيارة تستطيع السير لمسافة قصيرة؟ (لوضعها على الونش بسهولة)
              </label>
            </div>
          </div>

          {/* 4. التسعير والشروط */}
          <div className="bg-brand-50/70 p-4 rounded-lg border border-brand-200/80 space-y-3">
            <div className="flex items-center justify-between text-sm">
              <span className="font-bold text-brand-900">أجرة السحب التقديرية (ذهاباً وإياباً):</span>
              <span className="font-black text-brand-700 text-base">120 ₪</span>
            </div>
            <p className="text-xs text-brand-800 leading-relaxed">
              * سيتم تأكيد السعر النهائي معك بالاتصال قبل تحرك الونش. أجرة السحب تدفعها كاش للسائق عند الاستلام من بيتك.
            </p>

            <div className="flex items-start gap-2 pt-2 border-t border-brand-200/60">
              <input
                type="checkbox"
                id="terms_accepted"
                name="terms_accepted"
                value="true"
                required
                className="w-4 h-4 mt-0.5 rounded text-brand-600 focus:ring-brand-500 border-slate-300"
              />
              <label htmlFor="terms_accepted" className="text-xs text-slate-700 leading-tight cursor-pointer">
                أوافق على <Link href="/terms" target="_blank" className="text-brand-700 font-bold underline">شروط الخدمة وسياسة المسؤولية</Link>، وأقر بأنني صاحب المركبة أو مفوض عنها.
              </label>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-4 rounded-lg bg-brand-600 hover:bg-brand-700 text-white font-extrabold text-base transition flex items-center justify-center gap-2 disabled:opacity-70 cursor-pointer"
          >
            {loading ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                <span>جاري إرسال الطلب...</span>
              </>
            ) : (
              <>
                <CheckCircle className="w-5 h-5" />
                <span>إرسال الطلب وتأكيد الحجز</span>
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
}
