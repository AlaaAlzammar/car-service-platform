// tests/store.test.ts
import { describe, it, expect, beforeEach } from 'vitest';
import {
  createServiceRequest,
  transitionRequest,
  assignRequestByAdmin,
  provideQuote,
  finalizeRepair,
  submitRating,
  getRequestById,
  getRequestEvents,
  getMechanics,
} from '../src/lib/store';

describe('Data Store & Order Lifecycle (دورة حياة الطلب وسجل الأحداث)', () => {
  let createdRequestId: string;

  it('ينشئ طلباً جديداً مع رموز التتبع ويسجل حدث الإنشاء', async () => {
    const req = await createServiceRequest({
      customer_name: 'خالد سليم',
      customer_phone: '0599554433',
      pickup_address: 'غزة - شارع عمر المختار',
      pickup_lat: 31.5100,
      pickup_lng: 34.4600,
      pickup_notes: 'قرب مدرسة ظافر المصري',
      car_make: 'كيا',
      car_model: 'سبورتاج',
      car_year: 2020,
      plate_number: '6-1234-90',
      problem_description: 'حرارة المحرك ترتفع بشكل مفاجئ',
      can_drive: false,
      city_id: 'city-gaza',
      mechanic_id: null,
      tow_company_id: null,
    });

    expect(req.id).toBeDefined();
    expect(req.public_token.length).toBeGreaterThanOrEqual(32);
    expect(req.driver_token.length).toBeGreaterThanOrEqual(32);
    expect(req.status).toBe('new');
    expect(req.commission_amount).toBe(0);

    createdRequestId = req.id;

    const events = await getRequestEvents(createdRequestId);
    expect(events.length).toBeGreaterThanOrEqual(1);
    expect(events[0].event_type).toBe('طلب جديد');
  });

  it('يقوم المشرف بتعيين الميكانيكي وشركة السحب وتتحول الحالة إلى confirmed', async () => {
    const res = await assignRequestByAdmin(createdRequestId, 'mech-1', 'tow-1', 120);
    expect(res.success).toBe(true);

    const updated = await getRequestById(createdRequestId);
    expect(updated?.status).toBe('confirmed');
    expect(updated?.mechanic_id).toBe('mech-1');
    expect(updated?.tow_company_id).toBe('tow-1');
  });

  it('يقوم السائق باستلام السيارة tow_to_mechanic وتسجيل دفع أجرة السحب', async () => {
    const res = await transitionRequest(createdRequestId, 'tow_to_mechanic', 'driver');
    expect(res.success).toBe(true);

    const updated = await getRequestById(createdRequestId);
    expect(updated?.status).toBe('tow_to_mechanic');
    expect(updated?.tow_fee_paid).toBe(true);
  });

  it('يقوم الميكانيكي باستلام السيارة في الورشة وتنسخ العمولة فوراً من الإعدادات', async () => {
    const res = await transitionRequest(createdRequestId, 'at_mechanic', 'mechanic');
    expect(res.success).toBe(true);

    const updated = await getRequestById(createdRequestId);
    expect(updated?.status).toBe('at_mechanic');
    expect(updated?.commission_amount).toBe(50); // القيمة الافتراضية للعمولة
    expect(updated?.commission_status).toBe('unbilled');
  });

  it('يقوم الميكانيكي بإدخال السعر المتوقع وتتحول الحالة إلى quote_given', async () => {
    const res = await provideQuote(createdRequestId, 400, 'استبدال ترموستات وطرمبة ماء');
    expect(res.success).toBe(true);

    const updated = await getRequestById(createdRequestId);
    expect(updated?.status).toBe('quote_given');
    expect(updated?.estimated_repair_price).toBe(400);
  });

  it('يوافق الزبون على السعر وتتحول الحالة إلى in_repair', async () => {
    const res = await transitionRequest(createdRequestId, 'in_repair', 'customer');
    expect(res.success).toBe(true);

    const updated = await getRequestById(createdRequestId);
    expect(updated?.status).toBe('in_repair');
  });

  it('ينهي الميكانيكي الإصلاح ويحدد السعر النهائي وتتحول الحالة إلى ready', async () => {
    const res = await finalizeRepair(createdRequestId, 420, 'تم استبدال الترموستات ومياه الروديتر الأصلية');
    expect(res.success).toBe(true);

    const updated = await getRequestById(createdRequestId);
    expect(updated?.status).toBe('ready');
    expect(updated?.final_repair_price).toBe(420);
  });

  it('السائق يستلم للإرجاع tow_to_customer ثم يسلم للزبون delivered', async () => {
    const towRes = await transitionRequest(createdRequestId, 'tow_to_customer', 'driver');
    expect(towRes.success).toBe(true);

    const delRes = await transitionRequest(createdRequestId, 'delivered', 'driver');
    expect(delRes.success).toBe(true);

    const updated = await getRequestById(createdRequestId);
    expect(updated?.status).toBe('delivered');
  });

  it('الزبون يقيم الميكانيكي ويتحول الطلب إلى completed مع تحديث معدل التقييم', async () => {
    const res = await submitRating(createdRequestId, 5, 'خدمة ممتازة وسريعة جداً');
    expect(res.success).toBe(true);

    const updated = await getRequestById(createdRequestId);
    expect(updated?.status).toBe('completed');

    const mechs = await getMechanics();
    const mech = mechs.find((m) => m.id === 'mech-1');
    expect(mech?.ratings_count).toBeGreaterThanOrEqual(1);
  });
});
