// tests/phase2-flow.test.ts
import { describe, it, expect } from 'vitest';
import {
  createServiceRequest,
  assignRequestByAdmin,
  transitionRequest,
  getRequestById,
  getRequestEvents,
  getRequestByPublicToken,
  getRequestByDriverToken,
} from '../src/lib/store';
import {
  generateWhatsAppUrl,
  createCustomerWhatsAppMessage,
  createDriverWhatsAppMessage,
} from '../src/lib/whatsapp';

describe('المرحلة 2: دورة الطلب الأساسية ورابط السائق ولوحة المشرف (Phase 2 Core Flow)', () => {
  let requestId: string;
  let customerPublicToken: string;
  let driverMagicToken: string;

  // 1. الزبون يقدم طلب جديد من نموذج /request
  it('الزبون يقدم طلباً جديداً ويحصل على رموز التتبع والرابط السحري للسائق', async () => {
    const req = await createServiceRequest({
      customer_name: 'إبراهيم الغزالي',
      customer_phone: '0599223344',
      pickup_address: 'غزة - شارع الثلاثيني قرب مفترق السرايا',
      pickup_lat: 31.5150,
      pickup_lng: 34.4550,
      pickup_notes: 'السيارة مركونة في كراج البناية الأرضي',
      car_make: 'فولكسفاغن',
      car_model: 'جولف 7',
      car_year: 2017,
      plate_number: '6-9876-90',
      problem_description: 'توقف الجير الأوتوماتيك عن التبديل وظهور علامة فحص المحرك',
      can_drive: false,
      city_id: 'city-gaza',
      mechanic_id: null,
      tow_company_id: null,
    });

    expect(req.id).toBeDefined();
    expect(req.status).toBe('new');
    expect(req.public_token.length).toBeGreaterThanOrEqual(32);
    expect(req.driver_token.length).toBeGreaterThanOrEqual(32);

    requestId = req.id;
    customerPublicToken = req.public_token;
    driverMagicToken = req.driver_token;

    // التحقق من إمكانية استرجاع الطلب عبر public_token
    const customerView = await getRequestByPublicToken(customerPublicToken);
    expect(customerView?.id).toBe(requestId);

    // التحقق من إمكانية استرجاع الطلب عبر driver_token
    const driverView = await getRequestByDriverToken(driverMagicToken);
    expect(driverView?.id).toBe(requestId);

    // التحقق من تسجيل حدث الإنشاء في سجل الأحداث
    const events = await getRequestEvents(requestId);
    expect(events.length).toBe(1);
    expect(events[0].event_type).toBe('طلب جديد');
    expect(events[0].actor_type).toBe('customer');
  });

  // 2. المشرف يعين الميكانيكي وشركة السحب وتتحول الحالة إلى confirmed
  it('المشرف يعين الكراج والونش ويولد روابط واتساب المجهزة', async () => {
    const assignRes = await assignRequestByAdmin(requestId, 'mech-1', 'tow-1', 120, 'تم التنسيق مع أبو خالد لتحريك الونش');
    expect(assignRes.success).toBe(true);

    const updated = await getRequestById(requestId);
    expect(updated?.status).toBe('confirmed');
    expect(updated?.mechanic_id).toBe('mech-1');
    expect(updated?.tow_company_id).toBe('tow-1');
    expect(updated?.tow_fee_total).toBe(120);

    // التحقق من توليد روابط واتساب الصحيحة
    const trackingUrl = `http://localhost:3000/track/${customerPublicToken}`;
    const customerMsg = createCustomerWhatsAppMessage('إبراهيم', trackingUrl, 'فولكسفاغن جولف');
    const customerWa = generateWhatsAppUrl('0599223344', customerMsg);
    expect(customerWa).toContain('https://wa.me/970599223344?text=');

    const driverMagicUrl = `http://localhost:3000/driver/${driverMagicToken}`;
    const driverMsg = createDriverWhatsAppMessage('أبو خالد', driverMagicUrl, updated!.pickup_address, updated!.customer_phone, 'فولكسفاغن جولف', 120);
    const driverWa = generateWhatsAppUrl('0599887766', driverMsg);
    expect(driverWa).toContain('https://wa.me/970599887766?text=');

    // التحقق من تسجيل حدث التعيين في سجل الأحداث
    const events = await getRequestEvents(requestId);
    expect(events.length).toBe(2);
    expect(events[1].event_type).toBe('تعيين الميكانيكي وشركة السحب');
    expect(events[1].status_to).toBe('confirmed');
    expect(events[1].actor_type).toBe('admin');
  });

  // 3. سائق الونش يضغط "استلمت السيارة ودفع الزبون أجرة السحب"
  it('السائق يستلم السيارة من الزبون ويسجل دفع أجرة السحب tow_to_mechanic', async () => {
    const res = await transitionRequest(
      requestId,
      'tow_to_mechanic',
      'driver',
      null,
      'تم استلام السيارة ودفع الزبون مبلغ 120 شيكل كاش'
    );
    expect(res.success).toBe(true);

    const updated = await getRequestById(requestId);
    expect(updated?.status).toBe('tow_to_mechanic');
    expect(updated?.tow_fee_paid).toBe(true);

    const events = await getRequestEvents(requestId);
    expect(events.length).toBe(3);
    expect(events[2].status_to).toBe('tow_to_mechanic');
    expect(events[2].actor_type).toBe('driver');
  });

  // 4. السائق يسلم السيارة في الورشة
  it('السيارة تصل إلى ورشة الميكانيكي at_mechanic', async () => {
    const res = await transitionRequest(
      requestId,
      'at_mechanic',
      'mechanic',
      'mech-1',
      'تم استلام السيارة في الورشة'
    );
    expect(res.success).toBe(true);

    const updated = await getRequestById(requestId);
    expect(updated?.status).toBe('at_mechanic');
    expect(updated?.commission_amount).toBe(50); // تم تجميد ونسخ العمولة تلقائياً
  });

  // 5. محاكاة انتهاء الصيانة (الميكانيكي يعلن ready)
  it('الميكانيكي ينهي أعمال الإصلاح وتصبح السيارة جاهزة للإرجاع ready', async () => {
    // تخطي إداري للمحاكاة
    const res = await transitionRequest(requestId, 'ready', 'admin', null, 'انتهاء أعمال الصيانة بنجاح');
    expect(res.success).toBe(true);

    const updated = await getRequestById(requestId);
    expect(updated?.status).toBe('ready');
  });

  // 6. السائق يستلم السيارة للإرجاع tow_to_customer
  it('السائق يستلم السيارة من الورشة لنقلها لباب بيت الزبون tow_to_customer', async () => {
    const res = await transitionRequest(
      requestId,
      'tow_to_customer',
      'driver',
      null,
      'الونش في الطريق لإعادة السيارة للزبون'
    );
    expect(res.success).toBe(true);

    const updated = await getRequestById(requestId);
    expect(updated?.status).toBe('tow_to_customer');
  });

  // 7. السائق يسلم السيارة لباب بيت الزبون delivered
  it('السائق يؤكد تسليم السيارة لباب بيت الزبون delivered ويكتمل مسار المرحلة 2 بنجاح', async () => {
    const res = await transitionRequest(
      requestId,
      'delivered',
      'driver',
      null,
      'تم تسليم السيارة لباب بيت الزبون بنجاح تام'
    );
    expect(res.success).toBe(true);

    const updated = await getRequestById(requestId);
    expect(updated?.status).toBe('delivered');

    // التحقق من تسجيل كافة الانتقالات الـ 7 في سجل التدقيق request_events
    const events = await getRequestEvents(requestId);
    expect(events.length).toBe(7);

    // التأكد من أن السجل يوثق جميع الحالات بتسلسل زمني سليم
    const statuses = events.map((e) => e.status_to);
    expect(statuses).toEqual([
      'new',
      'confirmed',
      'tow_to_mechanic',
      'at_mechanic',
      'ready',
      'tow_to_customer',
      'delivered',
    ]);
  });
});
