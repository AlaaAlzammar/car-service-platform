// src/app/admin/mechanics/page.tsx
import Link from 'next/link';
import { Wrench, Star, Phone, MapPin, Shield, CheckCircle, Ban, Clock } from 'lucide-react';
import { getMechanics } from '@/lib/store';

export default async function AdminMechanicsPage() {
  const mechanics = await getMechanics();

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Link href="/admin" className="text-xs text-slate-400 hover:text-slate-600">لوحة المشرف</Link>
            <span className="text-xs text-slate-300">/</span>
            <span className="text-xs font-bold text-brand-600">الميكانيكيون المعتمدون</span>
          </div>
          <h1 className="text-2xl font-black text-slate-900">إدارة شبكة الورش والكراجات</h1>
        </div>

        <button className="px-4 py-2.5 rounded-xl bg-brand-600 text-white font-bold text-xs shadow hover:bg-brand-700 transition">
          + إضافة ورشة ميكانيكي جديدة
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {mechanics.map((mech) => (
          <div
            key={mech.id}
            className={`bg-white rounded-3xl border p-6 shadow-sm flex flex-col justify-between transition ${
              mech.status === 'suspended'
                ? 'border-rose-200 bg-rose-50/20'
                : mech.status === 'pending'
                ? 'border-amber-200 bg-amber-50/20'
                : 'border-slate-200'
            }`}
          >
            <div>
              <div className="flex items-start justify-between gap-2 mb-3">
                <div>
                  <h3 className="font-extrabold text-base text-slate-900">{mech.shop_name}</h3>
                  <p className="text-xs text-slate-500">{mech.owner_name} • خبرة {mech.years_experience} سنة</p>
                </div>
                <span
                  className={`text-[11px] font-bold px-2.5 py-1 rounded-full ${
                    mech.status === 'approved'
                      ? 'bg-emerald-100 text-emerald-800'
                      : mech.status === 'suspended'
                      ? 'bg-rose-100 text-rose-800'
                      : 'bg-amber-100 text-amber-800'
                  }`}
                >
                  {mech.status === 'approved' ? 'معتمد' : mech.status === 'suspended' ? 'معلّق' : 'قيد المراجعة'}
                </span>
              </div>

              <div className="flex items-center gap-2 mb-4 bg-slate-50 p-2.5 rounded-xl border border-slate-100">
                <div className="flex items-center gap-1 text-amber-500 font-bold text-xs">
                  <Star className="w-4 h-4 fill-amber-400" />
                  <span>{mech.avg_rating}</span>
                </div>
                <span className="text-slate-300">•</span>
                <span className="text-xs text-slate-600">{mech.ratings_count} تقييمات مكتملة</span>
              </div>

              <p className="text-xs text-slate-600 mb-4 leading-relaxed">{mech.description}</p>

              <div className="flex flex-wrap gap-1.5 mb-4">
                {mech.specialties.map((spec, i) => (
                  <span key={i} className="text-[11px] bg-slate-100 text-slate-700 px-2 py-0.5 rounded-md">
                    {spec}
                  </span>
                ))}
              </div>
            </div>

            <div className="pt-4 border-t border-slate-100 space-y-3">
              <div className="flex items-center justify-between text-xs text-slate-500">
                <span className="flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5 text-slate-400" />
                  <span className="truncate max-w-[150px]">{mech.address}</span>
                </span>
                <a href={`tel:${mech.phone}`} className="font-bold text-brand-600 hover:underline">
                  {mech.phone}
                </a>
              </div>

              {mech.status === 'suspended' && (
                <div className="p-2 bg-rose-50 rounded-xl border border-rose-200 text-[11px] text-rose-700 font-semibold">
                  ⚠️ الورشة معلقة: لا تظهر في قوائم التعيين للطلبات الجديدة
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
