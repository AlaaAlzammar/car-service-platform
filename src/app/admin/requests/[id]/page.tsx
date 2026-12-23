// src/app/admin/requests/[id]/page.tsx
'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  Car,
  Wrench,
  Truck,
  Phone,
  MessageSquare,
  DollarSign,
  AlertCircle,
  CheckCircle,
  Clock,
  ArrowRight,
  ExternalLink,
  Shield,
  Loader2,
  FileText,
} from 'lucide-react';
import {
  adminAssignOrderAction,
  adminOverrideStatusAction,
  adminUpdateCommissionStatusAction,
} from '@/app/actions/admin';
import {
  generateWhatsAppUrl,
  createCustomerWhatsAppMessage,
  createDriverWhatsAppMessage,
  createMechanicWhatsAppMessage,
} from '@/lib/whatsapp';
import { STATUS_LABELS_AR } from '@/lib/state-machine';
import {
  ServiceRequest,
  RequestEvent,
  Mechanic,
  TowCompany,
  RequestStatus,
  CommissionStatus,
} from '@/types/database';

export default function AdminRequestDetailPage({ params }: { params: { id: string } }) {
  const router = useRouter();
  const [data, setData] = useState<{
    request: ServiceRequest;
    events: RequestEvent[];
    mechanics: Mechanic[];
    towCompanies: TowCompany[];
  } | null>(null);

  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // فورم التعيين
  const [selectedMechanic, setSelectedMechanic] = useState<string>('');
  const [selectedTow, setSelectedTow] = useState<string>('');
  const [towFee, setTowFee] = useState<number>(120);
  const [assignNotes, setAssignNotes] = useState<string>('');

  // فورم تغيير الحالة
  const [overrideStatus, setOverrideStatus] = useState<RequestStatus>('confirmed');
  const [overrideNote, setOverrideNote] = useState<string>('');

  const fetchDetails = async () => {
    try {
      const res = await fetch(`/api/admin/requests/${params.id}`);
      if (res.ok) {
        const json = await res.json();
        setData(json);
        if (json.request) {
          setSelectedMechanic(json.request.mechanic_id || (json.mechanics[0]?.id ?? ''));
          setSelectedTow(json.request.tow_company_id || (json.towCompanies[0]?.id ?? ''));
          setTowFee(json.request.tow_fee_total || 120);
          setOverrideStatus(json.request.status);
        }
      }
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDetails();
  }, [params.id]);

  // تعيين الميكانيكي والونش
  const handleAssign = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!data?.request) return;
    setActionLoading(true);
    setError(null);
    try {
      const res = await adminAssignOrderAction(
        data.request.id,
        selectedMechanic,
        selectedTow,
        towFee,
        assignNotes
      );
      if (res.success) {
        await fetchDetails();
        alert('تم تعيين الميكانيكي وشركة السحب بنجاح!');
      } else {
        setError(res.error || 'فشل التعيين');
      }
    } catch (err: any) {
      setError(err.message);
    } finally {
      setActionLoading(false);
    }
  };

  // تغيير الحالة يدوياً من المشرف
  const handleOverrideStatus = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!data?.request) return;
    if (!confirm(`هل تؤكد تغيير حالة الطلب يدوياً إلى ${STATUS_LABELS_AR[overrideStatus]}؟`)) return;
    setActionLoading(true);
    try {
      const res = await adminOverrideStatusAction(data.request.id, overrideStatus, overrideNote);
      if (res.success) {
        await fetchDetails();
      } else {
        setError(res.error || 'فشل تغيير الحالة');
      }
    } catch (err: any) {
      setError(err.message);
    } finally {
      setActionLoading(false);
    }
  };

  // تحديث حالة دفع العمولة
  const handleCommissionStatus = async (status: CommissionStatus) => {
    if (!data?.request) return;
    setActionLoading(true);
    try {
      await adminUpdateCommissionStatusAction(data.request.id, status);
      await fetchDetails();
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
        <span className="text-sm font-bold text-slate-600">جاري تحميل بيانات الطلب...</span>
      </div>
    );
  }

  if (!data?.request) {
    return (
      <div className="max-w-md mx-auto my-12 p-6 bg-white rounded-3xl border text-center">
        <AlertCircle className="w-12 h-12 text-rose-500 mx-auto mb-2" />
        <h2 className="text-base font-bold text-slate-900">الطلب غير موجود</h2>
        <Link href="/admin/requests" className="text-xs text-brand-600 font-bold underline mt-4 block">
          العودة لقائمة الطلبات
        </Link>
      </div>
    );
  }

  const { request, events, mechanics, towCompanies } = data;
  const baseUrl = typeof window !== 'undefined' ? window.location.origin : 'http://localhost:3000';

  // روابط التتبع والسحرية
  const trackingUrl = `${baseUrl}/track/${request.public_token}`;
  const driverMagicUrl = `${baseUrl}/driver/${request.driver_token}`;
  const mechanicDashboardUrl = `${baseUrl}/mechanic/requests/${request.id}`;

  const currentMechanic = mechanics.find((m) => m.id === request.mechanic_id);
  const currentTow = towCompanies.find((t) => t.id === request.tow_company_id);

  // نصوص وأزرار الواتساب الجاهزة
  const customerWaUrl = generateWhatsAppUrl(
    request.customer_phone,
    createCustomerWhatsAppMessage(
      request.customer_name,
      trackingUrl,
      `${request.car_make} ${request.car_model}`
    )
  );

  const driverWaUrl = currentTow
    ? generateWhatsAppUrl(
        currentTow.phone,
        createDriverWhatsAppMessage(
          currentTow.contact_name,
          driverMagicUrl,
          request.pickup_address,
          request.customer_phone,
          `${request.car_make} ${request.car_model}`,
          request.tow_fee_total
        )
      )
    : null;

  const mechanicWaUrl = currentMechanic
    ? generateWhatsAppUrl(
        currentMechanic.phone,
        createMechanicWhatsAppMessage(
          currentMechanic.owner_name,
          `${request.car_make} ${request.car_model}`,
          request.problem_description,
          mechanicDashboardUrl
        )
      )
    : null;

  return (
    <div className="max-w-5xl mx-auto px-4 py-8 space-y-6">
      <div className="flex items-center justify-between">
        <Link
          href="/admin/requests"
          className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 hover:text-slate-900 bg-white px-3 py-1.5 rounded-xl border border-slate-200 transition"
        >
          <ArrowRight className="w-4 h-4" />
          <span>العودة لجدول الطلبات</span>
        </Link>
        <span className="text-xs font-bold px-3 py-1 rounded-full bg-slate-100 text-slate-700 font-mono">
          معرّف الطلب: #{request.id}
        </span>
      </div>

      {error && (
        <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 text-rose-600 flex-shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* 1. نظرة عامة وتفاصيل الطلب */}
      <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="text-xs font-bold text-slate-400">تاريخ الطلب: {new Date(request.created_at).toLocaleString('ar-EG')}</span>
            </div>
            <h1 className="text-2xl font-black text-slate-900">
              {request.car_make} {request.car_model} {request.car_year ? `(${request.car_year})` : ''}
            </h1>
            <p className="text-xs text-slate-500 mt-0.5">
              الزبون: {request.customer_name} • هاتف: <a href={`tel:${request.customer_phone}`} className="font-bold underline text-brand-600">{request.customer_phone}</a>
            </p>
          </div>

          <span
            className={`px-3 py-1 rounded-full text-xs font-bold ${
              request.status === 'new'
                ? 'bg-rose-100 text-rose-800'
                : request.status === 'completed'
                ? 'bg-emerald-100 text-emerald-800'
                : 'bg-brand-100 text-brand-800'
            }`}
          >
            {STATUS_LABELS_AR[request.status]}
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
          <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100 space-y-2">
            <span className="font-bold text-slate-800 block">عنوان الاستلام والملاحظات:</span>
            <p className="text-slate-700 leading-relaxed">{request.pickup_address}</p>
            {request.pickup_notes && (
              <p className="text-amber-800 bg-amber-50 p-2 rounded-lg border border-amber-200/50">
                ملاحظة السائق: {request.pickup_notes}
              </p>
            )}
            <span className="text-slate-500 block pt-1">
              حالة السير: {request.can_drive ? '✓ تتحرك لمسافة قصيرة' : '⚠️ معطلة تماماً'}
            </span>
          </div>

          <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100 space-y-2">
            <span className="font-bold text-slate-800 block">وصف العطل المبلغ عنه:</span>
            <p className="text-slate-700 leading-relaxed">{request.problem_description}</p>
            <div className="pt-2 border-t border-slate-200/60 flex items-center justify-between">
              <span>السعر المتوقع: {request.estimated_repair_price ? `${request.estimated_repair_price} ₪` : 'لم يحدد'}</span>
              <span>السعر النهائي: {request.final_repair_price ? `${request.final_repair_price} ₪` : 'لم يحدد'}</span>
            </div>
          </div>
        </div>
      </div>

      {/* 2. أزرار واتساب السريعة (One-Click WhatsApp Buttons) */}
      <div className="bg-emerald-50 rounded-3xl border border-emerald-200 p-6 shadow-sm">
        <div className="flex items-center gap-2 mb-3">
          <MessageSquare className="w-5 h-5 text-emerald-600" />
          <h2 className="text-sm font-extrabold text-emerald-950">إرسال روابط واتساب الجاهزة (wa.me)</h2>
        </div>
        <p className="text-xs text-emerald-800 mb-4">
          اضغط لفتح تطبيق واتساب برسالة مجهزة مسبقاً لكل طرف دون الحاجة لنسخ الروابط يدوياً:
        </p>

        <div className="flex flex-wrap gap-3">
          <a
            href={customerWaUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-sm transition"
          >
            <MessageSquare className="w-4 h-4" />
            <span>إرسال رابط التتبع للزبون</span>
            <ExternalLink className="w-3 h-3" />
          </a>

          {driverWaUrl && (
            <a
              href={driverWaUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-900 text-white font-bold text-xs shadow-sm transition"
            >
              <Truck className="w-4 h-4 text-emerald-400" />
              <span>إرسال الرابط السحري لسائق الونش</span>
              <ExternalLink className="w-3 h-3" />
            </a>
          )}

          {mechanicWaUrl && (
            <a
              href={mechanicWaUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-brand-700 hover:bg-brand-800 text-white font-bold text-xs shadow-sm transition"
            >
              <Wrench className="w-4 h-4 text-brand-300" />
              <span>إرسال إشعار للميكانيكي</span>
              <ExternalLink className="w-3 h-3" />
            </a>
          )}
        </div>
      </div>

      {/* 3. تعيين الميكانيكي والونش وتأكيد السعر */}
      <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm space-y-4">
        <h2 className="text-sm font-extrabold text-slate-900 flex items-center gap-2 border-b border-slate-100 pb-2">
          <CheckCircle className="w-4 h-4 text-brand-600" />
          <span>تعيين الورشة وشركة السحب</span>
        </h2>

        <form onSubmit={handleAssign} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">الميكانيكي المعتمد</label>
              <select
                value={selectedMechanic}
                onChange={(e) => setSelectedMechanic(e.target.value)}
                required
                className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-xs font-medium outline-none focus:ring-2 focus:ring-brand-500"
              >
                {mechanics
                  .filter((m) => m.status === 'approved')
                  .map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.shop_name} ({m.avg_rating} ★ - {m.specialties.slice(0, 2).join('، ')})
                    </option>
                  ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">شركة السحب (الونش)</label>
              <select
                value={selectedTow}
                onChange={(e) => setSelectedTow(e.target.value)}
                required
                className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-xs font-medium outline-none focus:ring-2 focus:ring-brand-500"
              >
                {towCompanies
                  .filter((t) => t.is_active)
                  .map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.name} ({t.contact_name})
                    </option>
                  ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">أجرة السحب (شيكل)</label>
              <input
                type="number"
                min="0"
                value={towFee}
                onChange={(e) => setTowFee(Number(e.target.value))}
                className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-xs font-bold outline-none focus:ring-2 focus:ring-brand-500"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={actionLoading}
            className="px-6 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-700 text-white font-bold text-xs shadow transition flex items-center gap-2 cursor-pointer disabled:opacity-50"
          >
            {actionLoading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <CheckCircle className="w-3.5 h-3.5" />}
            <span>حفظ التعيين وتأكيد الطلب (confirmed)</span>
          </button>
        </form>
      </div>

      {/* 4. الإدارة المالية والعمولات وتغيير الحالة يدوياً */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* حالة العمولة والتحصيل */}
        <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm space-y-4">
          <h2 className="text-sm font-extrabold text-slate-900 flex items-center gap-2 border-b border-slate-100 pb-2">
            <DollarSign className="w-4 h-4 text-emerald-600" />
            <span>العمولة والتحصيل المالي</span>
          </h2>

          <div className="space-y-2 text-xs">
            <div className="flex justify-between py-1 border-b border-slate-100">
              <span className="text-slate-500">عمولة المنصة:</span>
              <span className="font-black text-slate-900">{request.commission_amount} ₪</span>
            </div>
            <div className="flex justify-between py-1 border-b border-slate-100">
              <span className="text-slate-500">حالة سداد العمولة:</span>
              <span className="font-bold text-brand-700">{request.commission_status}</span>
            </div>
            <div className="flex justify-between py-1 border-b border-slate-100">
              <span className="text-slate-500">أجرة السحب:</span>
              <span className="font-bold text-slate-900">{request.tow_fee_total} ₪ ({request.tow_fee_paid ? 'مدفوعة للسائق' : 'غير مدفوعة'})</span>
            </div>
          </div>

          <div className="pt-2 flex items-center gap-2">
            <span className="text-xs text-slate-500">تحديث حالة العمولة:</span>
            <button
              onClick={() => handleCommissionStatus('unbilled')}
              className="px-2 py-1 bg-slate-100 hover:bg-slate-200 rounded text-[11px] font-bold"
            >
              غير مفوترة
            </button>
            <button
              onClick={() => handleCommissionStatus('billed')}
              className="px-2 py-1 bg-amber-100 hover:bg-amber-200 text-amber-800 rounded text-[11px] font-bold"
            >
              مفوترة
            </button>
            <button
              onClick={() => handleCommissionStatus('paid')}
              className="px-2 py-1 bg-emerald-100 hover:bg-emerald-200 text-emerald-800 rounded text-[11px] font-bold"
            >
              تم التحصيل (paid)
            </button>
          </div>
        </div>

        {/* تجاوز الحالة يدوياً من المشرف */}
        <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm space-y-4">
          <h2 className="text-sm font-extrabold text-slate-900 flex items-center gap-2 border-b border-slate-100 pb-2">
            <Shield className="w-4 h-4 text-purple-600" />
            <span>تغيير الحالة يدوياً (صلاحية المشرف)</span>
          </h2>

          <form onSubmit={handleOverrideStatus} className="space-y-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">اختر الحالة المراد التحويل إليها</label>
              <select
                value={overrideStatus}
                onChange={(e) => setOverrideStatus(e.target.value as RequestStatus)}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-medium outline-none"
              >
                {Object.entries(STATUS_LABELS_AR).map(([k, v]) => (
                  <option key={k} value={k}>
                    {v} ({k})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <input
                type="text"
                value={overrideNote}
                onChange={(e) => setOverrideNote(e.target.value)}
                placeholder="ملاحظة التغيير (اختياري)..."
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={actionLoading}
              className="w-full py-2.5 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs shadow transition flex items-center justify-center gap-2"
            >
              <span>تطبيق تغيير الحالة</span>
            </button>
          </form>
        </div>
      </div>

      {/* 5. سجل الأحداث والتدقيق الكامل (Audit Log) */}
      <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm space-y-4">
        <h2 className="text-sm font-extrabold text-slate-900 flex items-center gap-2 border-b border-slate-100 pb-2">
          <Clock className="w-4 h-4 text-brand-600" />
          <span>سجل الأحداث والتدقيق للطلب ({events.length})</span>
        </h2>

        <div className="divide-y divide-slate-100">
          {events.map((ev) => (
            <div key={ev.id} className="py-2.5 text-xs flex items-center justify-between">
              <div>
                <span className="font-bold text-slate-800">{ev.event_type}</span>
                {ev.note && <p className="text-slate-500 text-[11px] mt-0.5">{ev.note}</p>}
                <span className="text-[10px] text-slate-400">بواسطة: {ev.actor_type}</span>
              </div>
              <span className="text-[11px] text-slate-400 font-mono">
                {new Date(ev.created_at).toLocaleTimeString('ar-EG', {
                  hour: '2-digit',
                  minute: '2-digit',
                })}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
