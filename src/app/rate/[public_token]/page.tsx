// src/app/rate/[public_token]/page.tsx
'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Star, CheckCircle, AlertCircle, Loader2, ArrowRight } from 'lucide-react';
import { submitRatingAction } from '@/app/actions/ratings';
import { RatingIssue } from '@/types/database';

const ISSUES_LIST: { id: RatingIssue; label: string }[] = [
  { id: 'late', label: 'تأخير في الموعد' },
  { id: 'overpriced', label: 'سعر مبالغ فيه' },
  { id: 'poor_quality', label: 'جودة صيانة ضعيفة' },
  { id: 'damage', label: 'خدش أو ضرر بالسيارة' },
  { id: 'rude', label: 'معاملة غير لائقة' },
];

export default function RateOrderPage({ params }: { params: { public_token: string } }) {
  const router = useRouter();
  const [score, setScore] = useState<number>(5);
  const [hoveredScore, setHoveredScore] = useState<number | null>(null);
  const [comment, setComment] = useState<string>('');
  const [selectedIssues, setSelectedIssues] = useState<RatingIssue[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [submitted, setSubmitted] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const toggleIssue = (issue: RatingIssue) => {
    if (selectedIssues.includes(issue)) {
      setSelectedIssues(selectedIssues.filter((i) => i !== issue));
    } else {
      setSelectedIssues([...selectedIssues, issue]);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const res = await submitRatingAction(
        params.public_token,
        score,
        comment.trim() || null,
        selectedIssues
      );

      if (res.success) {
        setSubmitted(true);
      } else {
        setError(res.error || 'فشل إرسال التقييم');
      }
    } catch (err: any) {
      setError(err.message || 'حدث خطأ');
    } finally {
      setLoading(false);
    }
  };

  if (submitted) {
    return (
      <div className="max-w-md mx-auto my-16 p-8 bg-white rounded-3xl border border-slate-200 text-center shadow-sm">
        <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto mb-4">
          <CheckCircle className="w-8 h-8" />
        </div>
        <h2 className="text-xl font-black text-slate-900 mb-2">شكراً لتقييمك!</h2>
        <p className="text-sm text-slate-600 mb-6 leading-relaxed">
          تم استلام تقييمك بنجاح، ويساعدنا رأيك في الحفاظ على أعلى معايير الجودة لخدمات الصيانة والسحب في غزة.
        </p>
        <Link
          href={`/track/${params.public_token}`}
          className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-brand-600 text-white font-bold text-sm shadow hover:bg-brand-700 transition"
        >
          <span>العودة لصفحة التتبع</span>
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-xl mx-auto px-4 py-10">
      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 sm:p-8">
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-1 text-xs font-bold px-3 py-1 rounded-full bg-amber-50 text-amber-700 border border-amber-200 mb-2">
            <Star className="w-3.5 h-3.5 fill-amber-400" />
            <span>تقييم تجربة الخدمة</span>
          </div>
          <h1 className="text-2xl font-black text-slate-900">كيف كانت تجربتك معنا؟</h1>
          <p className="text-xs text-slate-500 mt-1">
            تقييمك للميكانيكي وسائق الونش بعد إتمام تسليم السيارة
          </p>
        </div>

        {error && (
          <div className="mb-6 p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-sm flex items-start gap-3">
            <AlertCircle className="w-5 h-5 flex-shrink-0 text-rose-600 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* اختيار النجوم 1-5 */}
          <div className="flex flex-col items-center gap-2 py-4 bg-slate-50 rounded-2xl border border-slate-100">
            <span id="score-label" className="text-xs font-bold text-slate-600">اختر التقييم بالنجوم:</span>
            <div role="group" aria-labelledby="score-label" className="flex items-center gap-2">
              {[1, 2, 3, 4, 5].map((val) => {
                const filled = (hoveredScore ?? score) >= val;
                return (
                  <button
                    key={val}
                    type="button"
                    onClick={() => setScore(val)}
                    onMouseEnter={() => setHoveredScore(val)}
                    onMouseLeave={() => setHoveredScore(null)}
                    aria-label={`${val} من 5 نجوم`}
                    aria-pressed={score === val}
                    className="p-1 rounded-lg transition transform hover:scale-110 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2"
                  >
                    <Star
                      aria-hidden="true"
                      className={`w-9 h-9 ${
                        filled ? 'text-amber-400 fill-amber-400' : 'text-slate-300'
                      }`}
                    />
                  </button>
                );
              })}
            </div>
            <span aria-live="polite" className="text-xs font-extrabold text-amber-700">
              {score === 5 && 'ممتاز جداً 🌟'}
              {score === 4 && 'جيد جداً 👍'}
              {score === 3 && 'مقبول 👌'}
              {score === 2 && 'سيء 👎'}
              {score === 1 && 'سيء جداً ⚠️'}
            </span>
          </div>

          {/* مشاكل إن وجدت (تظهر خصوصاً إذا كان التقييم منخفضاً) */}
          <div className="space-y-2">
            <span id="issues-label" className="block text-xs font-bold text-slate-700">
              هل واجهت أي من المشاكل التالية؟ (اختياري)
            </span>
            <div role="group" aria-labelledby="issues-label" className="flex flex-wrap gap-2">
              {ISSUES_LIST.map((issue) => {
                const selected = selectedIssues.includes(issue.id);
                return (
                  <button
                    key={issue.id}
                    type="button"
                    onClick={() => toggleIssue(issue.id)}
                    aria-pressed={selected}
                    className={`text-xs px-3 py-2 min-h-11 rounded-xl border transition focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 ${
                      selected
                        ? 'bg-rose-50 border-rose-300 text-rose-700 font-bold'
                        : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    {issue.label} {selected && '✓'}
                  </button>
                );
              })}
            </div>
          </div>

          {/* تعليق وملاحظات إضافية */}
          <div>
            <label htmlFor="rating-comment" className="block text-xs font-bold text-slate-700 mb-1">
              ملاحظاتك الإضافية (اختياري)
            </label>
            <textarea
              id="rating-comment"
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              rows={3}
              placeholder="اكتب ملاحظاتك عن جودة التصليح أو تعامل الورشة وسائق السحب..."
              className="w-full px-4 py-3 rounded-xl border border-slate-300 text-sm outline-none focus:ring-2 focus:ring-brand-500"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-4 rounded-2xl bg-brand-600 hover:bg-brand-700 text-white font-extrabold text-base shadow-lg shadow-brand-500/25 transition flex items-center justify-center gap-2 cursor-pointer disabled:opacity-70"
          >
            {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <CheckCircle className="w-5 h-5" />}
            <span>إرسال التقييم</span>
          </button>
        </form>
      </div>
    </div>
  );
}
