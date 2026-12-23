// tests/phase3-flow.test.ts
import { describe, it, expect } from 'vitest';
import {
  createServiceRequest,
  assignRequestByAdmin,
  transitionRequest,
  provideQuote,
  finalizeRepair,
  submitRating,
  getRequestById,
  getAllRequests,
  getMechanics,
  updateSettings,
} from '../src/lib/store';
import { adminUpdateCommissionStatusAction } from '../src/app/actions/admin';

describe('المرحلة 3: لوحة الميكانيكي والعمولات والتقييمات وتصدير الكشوفات (Phase 3 Mechanic & Commissions)', () => {
  let requestId: string;
  let mechanicId = 'mech-1';

  it('1. تهيئة الطلب وإسناده للميكانيكي وصولاً إلى مرحلة الونش tow_to_mechanic', async () => {
    const req = await createServiceRequest({
      customer_name: 'طارق الكرمي',
      customer_phone: '0599778899',
      pickup_address: 'غزة - شارع الجلاء قرب مفترق الشيخ رضوان',
      pickup_lat: 31.5100,
      pickup_lng: 34.4750,
      pickup_notes: 'السيارة أمام عمارة الأمل',
      car_make: 'سكودا',
      car_model: 'أوكتافيا',
      car_year: 2019,
      plate_number: '6-4567-90',
      problem_description: 'ارتفاع مفاجئ في حرارة المحرك مع تسريب مياه تبريد',
      can_drive: false,
      city_id: 'city-gaza',
      mechanic_id: null,
      tow_company_id: null,
    });

    requestId = req.id;

    // تعيين الميكانيكي والونش
    await assignRequestByAdmin(requestId, mechanicId, 'tow-1', 120);

    // السائق استلم السيارة متجهاً للورشة
    await transitionRequest(requestId, 'tow_to_mechanic', 'driver');

    const updated = await getRequestById(requestId);
    expect(updated?.status).toBe('tow_to_mechanic');
    expect(updated?.commission_amount).toBe(0); // لم تُسجل العمولة بعد لأنها لم تدخل الورشة
  });

  it('2. استلام السيارة في الورشة at_mechanic وتجميد عمولة المنصة الثابتة (50 ₪)', async () => {
    const res = await transitionRequest(
      requestId,
      'at_mechanic',
      'mechanic',
      mechanicId,
      'الميكانيكي: تم استلام السيارة في كراج النصر'
    );
    expect(res.success).toBe(true);

    const updated = await getRequestById(requestId);
    expect(updated?.status).toBe('at_mechanic');
    expect(updated?.commission_amount).toBe(50); // تم نسخ العمولة الثابتة من الإعدادات
    expect(updated?.commission_status).toBe('unbilled');

    // التحقق من قاعدة العمل: تغيير قيمة العمولة في الإعدادات لاحقاً لا يؤثر على هذا الطلب
    await updateSettings({ default_commission_amount: 70 });
    const checkAgain = await getRequestById(requestId);
    expect(checkAgain?.commission_amount).toBe(50); // ما زالت 50 ومجمدة
    // إعادة ضبط القيمة الافتراضية
    await updateSettings({ default_commission_amount: 50 });
  });

  it('3. الميكانيكي يفحص السيارة ويدخل السعر المتوقع quote_given', async () => {
    const res = await provideQuote(requestId, 450, 'تبديل طرمبة ماء وترموستات وفحص الروديتر');
    expect(res.success).toBe(true);

    const updated = await getRequestById(requestId);
    expect(updated?.status).toBe('quote_given');
    expect(updated?.estimated_repair_price).toBe(450);
  });

  it('4. الزبون يوافق على السعر والميكانيكي يباشر العمل ثم ينهيه بسعر نهائي ready', async () => {
    // موافقة الزبون
    const approveRes = await transitionRequest(requestId, 'in_repair', 'customer');
    expect(approveRes.success).toBe(true);

    // إنهاء الإصلاح وتأكيد السعر النهائي
    const readyRes = await finalizeRepair(requestId, 460, 'تم استبدال طرمبة الماء الأصلية وإضافة ماء تبريد ألماني');
    expect(readyRes.success).toBe(true);

    const updated = await getRequestById(requestId);
    expect(updated?.status).toBe('ready');
    expect(updated?.final_repair_price).toBe(460);
  });

  it('5. السائق يسلم السيارة للإرجاع delivered والزبون يقيّم الخدمة 5 نجوم completed', async () => {
    // إرجاع
    await transitionRequest(requestId, 'tow_to_customer', 'driver');
    await transitionRequest(requestId, 'delivered', 'driver');

    const deliveredReq = await getRequestById(requestId);
    expect(deliveredReq?.status).toBe('delivered');

    // الزبون يقيّم
    const rateRes = await submitRating(requestId, 5, 'صيانة ممتازة وتعامُل راقٍ من المعلم سامر وسائق الونش', []);
    expect(rateRes.success).toBe(true);

    const completedReq = await getRequestById(requestId);
    expect(completedReq?.status).toBe('completed');

    // التحقق من تحديث معدل تقييم الميكانيكي
    const mechanics = await getMechanics();
    const mech = mechanics.find((m) => m.id === mechanicId);
    expect(mech?.ratings_count).toBeGreaterThan(0);
    expect(mech?.avg_rating).toBeGreaterThanOrEqual(4.5);
  });

  it('6. ظهور الطلب في كشف العمولات وإمكانية تحديث حالة السداد unbilled -> billed -> paid', async () => {
    const allRequests = await getAllRequests();
    const commissionOrders = allRequests.filter(
      (r) => r.mechanic_id === mechanicId && r.commission_amount > 0
    );

    expect(commissionOrders.length).toBeGreaterThan(0);
    const targetOrder = commissionOrders.find((r) => r.id === requestId);
    expect(targetOrder).toBeDefined();
    expect(targetOrder?.commission_amount).toBe(50);

    // المشرف يقوم بفوترة العمولة وتوريدها
    const billRes = await adminUpdateCommissionStatusAction(requestId, 'paid');
    expect(billRes.success).toBe(true);

    const updated = await getRequestById(requestId);
    expect(updated?.commission_status).toBe('paid');
  });
});
