// src/app/mechanic/login/page.tsx
'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Wrench, Shield, ArrowLeft, Loader2, AlertCircle } from 'lucide-react';

export default function MechanicLoginPage() {
  const router = useRouter();
  const [phone, setPhone] = useState('0599112244'); // معبأ برقم ميكانيكي تجريبي لتسهيل التجربة
  const [password, setPassword] = useState('123456');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    // تسجيل دخول محلي مبسط
    setTimeout(() => {
      if (phone && password) {
        // حفظ جلسة مؤقتة في المتصفح
        if (typeof window !== 'undefined') {
          localStorage.setItem('mechanic_logged_in', 'true');
          localStorage.setItem('mechanic_phone', phone);
        }
        router.push('/mechanic');
      } else {
        setError('يرجى إدخال الهاتف وكلمة المرور');
        setLoading(false);
      }
    }, 600);
  };

  return (
    <div className="max-w-md mx-auto px-4 py-16">
      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 sm:p-8">
        <div className="text-center mb-6">
          <div className="w-12 h-12 rounded-2xl bg-brand-50 text-brand-600 flex items-center justify-center mx-auto mb-3">
            <Wrench className="w-6 h-6" />
          </div>
          <h1 className="text-2xl font-black text-slate-900">بوابة دخول الميكانيكي</h1>
          <p className="text-xs text-slate-500 mt-1">
            سجل دخولك لمتابعة السيارات المسندة لك وتحديد تكاليف الإصلاح
          </p>
        </div>

        {error && (
          <div className="mb-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-rose-600" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">رقم الهاتف المسجل</label>
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              required
              className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm outline-none focus:ring-2 focus:ring-brand-500"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">كلمة المرور</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm outline-none focus:ring-2 focus:ring-brand-500"
            />
          </div>

          <div className="p-3 bg-slate-50 rounded-xl border border-slate-100 text-[11px] text-slate-500 leading-relaxed">
            * تجربة سريعة: تم تعبئة البيانات مسبقاً بحساب المعلم سامر (كراج النصر).
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 rounded-xl bg-brand-600 hover:bg-brand-700 text-white font-bold text-sm shadow transition flex items-center justify-center gap-2 cursor-pointer disabled:opacity-70"
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Shield className="w-4 h-4" />}
            <span>دخول إلى لوحة التحكم</span>
          </button>
        </form>
      </div>
    </div>
  );
}
