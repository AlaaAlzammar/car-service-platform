-- seed.sql
-- بيانات أولية وتجريبية للمنصة (مدينة غزة)

-- 1. مدينة غزة
INSERT INTO cities (id, name_ar, is_active)
VALUES 
  ('11111111-1111-1111-1111-111111111111', 'غزة', true)
ON CONFLICT (id) DO NOTHING;

-- 2. إعدادات النظام الافتراضية
INSERT INTO settings (
  id,
  default_commission_amount,
  default_tow_fee,
  tow_fee_by_zone,
  min_ratings_for_review,
  low_rating_threshold,
  terms_text,
  support_phone
)
VALUES (
  1,
  50, -- 50 شيكل عمولة المنصة الثابتة لكل سيارة مستلمة
  120, -- 120 شيكل أجرة السحب ذهاباً وإياباً
  '{"gaza_center": 120, "gaza_outskirts": 150}'::jsonb,
  5,
  3.5,
  'شروط الخدمة: المنصة وسيط موثوق يربط أصحاب المركبات بمراكز صيانة وشركات سحب معتمدة. يلتزم الزبون بدفع أجرة السحب كاش لسائق الونش عند الاستلام. تكلفة الإصلاح تُدفع للميكانيكي مباشرة بعد المعاينة والموافقة.',
  '0599123456'
)
ON CONFLICT (id) DO UPDATE SET
  default_commission_amount = EXCLUDED.default_commission_amount,
  default_tow_fee = EXCLUDED.default_tow_fee,
  terms_text = EXCLUDED.terms_text,
  support_phone = EXCLUDED.support_phone;

-- 3. شركة السحب الشريكة (شركة الأمانة لسحب السيارات)
INSERT INTO tow_companies (
  id,
  name,
  contact_name,
  phone,
  whatsapp,
  city_id,
  is_active,
  notes_admin
)
VALUES (
  '22222222-2222-2222-2222-222222222222',
  'شركة الأمانة لسحب السيارات (ونش)',
  'أبو خالد الشامي',
  '0599887766',
  '970599887766',
  '11111111-1111-1111-1111-111111111111',
  true,
  'شركة معتمدة وسريعة، تغطي جميع مناطق غزة والمحيط'
)
ON CONFLICT (id) DO NOTHING;

-- 4. شركة سحب إضافية (ونش القدس السريع)
INSERT INTO tow_companies (
  id,
  name,
  contact_name,
  phone,
  whatsapp,
  city_id,
  is_active,
  notes_admin
)
VALUES (
  '33333333-3333-3333-3333-333333333333',
  'ونش القدس السريع - غزة ومحيطها',
  'طارق حلاوة',
  '0569778899',
  '970569778899',
  '11111111-1111-1111-1111-111111111111',
  true,
  'تغطية لمنطقة الرمال وتل الهوا والأحياء المجاورة'
)
ON CONFLICT (id) DO NOTHING;
