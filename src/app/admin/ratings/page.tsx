// src/app/admin/ratings/page.tsx
import Link from 'next/link';
import { Star, AlertTriangle, ShieldCheck, ArrowRight, User, Calendar } from 'lucide-react';
import { getRatings, getMechanics, getSettings } from '@/lib/store';

export default async function AdminRatingsPage() {
  const ratings = await getRatings();
  const mechanics = await getMechanics();
  const settings = await getSettings();

  // فحص تنبيه الميكانيكيين ذوي التقييم المنخفض
  const lowRatingMechanics = mechanics.filter(
    (m) =>
      m.ratings_count >= settings.min_ratings_for_review &&
      m.avg_rating < settings.low_rating_threshold
  );

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Link href="/admin" className="text-xs text-slate-400 hover:text-slate-600">لوحة المشرف</Link>
            <span className="text-xs text-slate-300">/</span>
            <span className="text-xs font-bold text-brand-600">تقييمات الزبائن والجودة</span>
          </div>
          <h1 className="text-2xl font-black text-slate-900">سجل تقييمات الخدمة والكراجات</h1>
        </div>
      </div>

      {/* تنبيه إذا تدنى تقييم أي ورشة عن الحد الأدنى */}
      {lowRatingMechanics.length > 0 && (
        <div className="p-5 rounded-2xl bg-amber-50 border border-amber-300 text-amber-900 space-y-2">
          <div className="flex items-center gap-2 font-bold text-sm">
            <AlertTriangle className="w-5 h-5 text-amber-600" />
            <span>تنبيه: ميكانيكيون تجاوزوا حد التقييم المنخفض (&lt; {settings.low_rating_threshold} ★)</span>
          </div>
          <p className="text-xs text-amber-800">
            الورشات التالية حصلت على تقييمات منخفضة تتطلب المراجعة أو تعليق الحساب مؤقتاً:
          </p>
          <div className="flex flex-wrap gap-2 pt-1">
            {lowRatingMechanics.map((m) => (
              <span key={m.id} className="text-xs bg-white px-3 py-1 rounded-xl border border-amber-300 font-bold">
                {m.shop_name} ({m.avg_rating} ★ من {m.ratings_count} تقييم)
              </span>
            ))}
          </div>
        </div>
      )}

      {/* قائمة التقييمات */}
      <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm space-y-4">
        <h2 className="text-sm font-extrabold text-slate-900 flex items-center gap-2 border-b border-slate-100 pb-2">
          <Star className="w-4 h-4 text-amber-500 fill-amber-400" />
          <span>كل تقييمات الزبائن ({ratings.length})</span>
        </h2>

        {ratings.length === 0 ? (
          <div className="py-12 text-center text-slate-400 text-xs">
            لا توجد تقييمات مسجلة حتى الآن. ستظهر التقييمات فور انتهاء الزبائن من تقييم خدمات السحب والتصليح.
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {ratings.map((r) => {
              const mech = mechanics.find((m) => m.id === r.mechanic_id);
              return (
                <div key={r.id} className="py-4 space-y-2 text-xs">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-slate-900 text-sm">
                        {mech?.shop_name || 'كراج صيانة'}
                      </span>
                      <div className="flex items-center gap-1 text-amber-500 font-bold bg-amber-50 px-2 py-0.5 rounded-md border border-amber-200">
                        <Star className="w-3.5 h-3.5 fill-amber-400" />
                        <span>{r.score} / 5</span>
                      </div>
                    </div>
                    <span className="text-[11px] text-slate-400 font-mono">
                      {new Date(r.created_at).toLocaleDateString('ar-EG')}
                    </span>
                  </div>

                  {r.comment && (
                    <p className="text-slate-700 bg-slate-50 p-3 rounded-xl border border-slate-100 leading-relaxed">
                      "{r.comment}"
                    </p>
                  )}

                  {r.issues && r.issues.length > 0 && (
                    <div className="flex flex-wrap gap-1 pt-1">
                      {r.issues.map((issue, idx) => (
                        <span key={idx} className="text-[10px] bg-rose-50 text-rose-700 px-2 py-0.5 rounded border border-rose-200 font-medium">
                          مشكلة: {issue}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
