-- 0001_initial_schema.sql
-- منصة ربط أصحاب السيارات بالميكانيكيين مع خدمة السحب (مدينة غزة)

-- 1. جدول المدن (Cities)
CREATE TABLE IF NOT EXISTS cities (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name_ar TEXT NOT NULL,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 2. جدول الحسابات الشخصية (Profiles للمشرف والميكانيكيين)
CREATE TABLE IF NOT EXISTS profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  role TEXT NOT NULL CHECK (role IN ('admin', 'mechanic')),
  full_name TEXT NOT NULL,
  phone TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 3. جدول الميكانيكيين (Mechanics)
CREATE TABLE IF NOT EXISTS mechanics (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  shop_name TEXT NOT NULL,
  owner_name TEXT NOT NULL,
  phone TEXT NOT NULL,
  whatsapp TEXT NOT NULL,
  city_id UUID NOT NULL REFERENCES cities(id),
  address TEXT NOT NULL,
  lat NUMERIC,
  lng NUMERIC,
  specialties TEXT[] NOT NULL DEFAULT '{}',
  years_experience INT NOT NULL DEFAULT 0,
  description TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL CHECK (status IN ('pending', 'approved', 'suspended')) DEFAULT 'pending',
  avg_rating NUMERIC NOT NULL DEFAULT 0,
  ratings_count INT NOT NULL DEFAULT 0,
  notes_admin TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 4. جدول شركات السحب (Tow Companies)
CREATE TABLE IF NOT EXISTS tow_companies (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  contact_name TEXT NOT NULL,
  phone TEXT NOT NULL,
  whatsapp TEXT NOT NULL,
  city_id UUID NOT NULL REFERENCES cities(id),
  is_active BOOLEAN NOT NULL DEFAULT true,
  notes_admin TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 5. جدول الطلبات الرئيسي (Requests)
CREATE TABLE IF NOT EXISTS requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  public_token TEXT UNIQUE NOT NULL, -- 32+ char crypto random string for tracking
  driver_token TEXT UNIQUE NOT NULL, -- Magic link token for tow driver
  
  -- بيانات الزبون
  customer_name TEXT NOT NULL,
  customer_phone TEXT NOT NULL,
  pickup_address TEXT NOT NULL,
  pickup_lat NUMERIC,
  pickup_lng NUMERIC,
  pickup_notes TEXT,
  
  -- بيانات السيارة
  car_make TEXT NOT NULL,
  car_model TEXT NOT NULL,
  car_year INT,
  plate_number TEXT,
  problem_description TEXT NOT NULL,
  can_drive BOOLEAN NOT NULL DEFAULT false,
  
  city_id UUID NOT NULL REFERENCES cities(id),
  
  -- التعيين
  mechanic_id UUID REFERENCES mechanics(id) ON DELETE SET NULL,
  tow_company_id UUID REFERENCES tow_companies(id) ON DELETE SET NULL,
  
  -- التسعير
  tow_fee_total NUMERIC NOT NULL DEFAULT 0, -- ذهاباً وإياباً
  tow_fee_paid BOOLEAN NOT NULL DEFAULT false,
  estimated_repair_price NUMERIC,
  final_repair_price NUMERIC,
  
  -- العمولة (تنسخ عند وصول الحالة إلى at_mechanic وتثبت)
  commission_amount NUMERIC NOT NULL DEFAULT 0,
  commission_status TEXT NOT NULL CHECK (commission_status IN ('unbilled', 'billed', 'paid')) DEFAULT 'unbilled',
  
  -- الحالة
  status TEXT NOT NULL CHECK (status IN (
    'new',
    'confirmed',
    'tow_to_mechanic',
    'at_mechanic',
    'quote_given',
    'in_repair',
    'ready',
    'tow_to_customer',
    'delivered',
    'completed',
    'cancelled'
  )) DEFAULT 'new',
  
  terms_accepted_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  cancel_reason TEXT,
  
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 6. سجل الأحداث والتدقيق (Request Events)
CREATE TABLE IF NOT EXISTS request_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  request_id UUID NOT NULL REFERENCES requests(id) ON DELETE CASCADE,
  actor_type TEXT NOT NULL CHECK (actor_type IN ('customer', 'admin', 'mechanic', 'driver', 'system')),
  actor_id UUID,
  event_type TEXT NOT NULL,
  status_from TEXT,
  status_to TEXT,
  note TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 7. جدول التقييمات (Ratings)
CREATE TABLE IF NOT EXISTS ratings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  request_id UUID UNIQUE NOT NULL REFERENCES requests(id) ON DELETE CASCADE,
  mechanic_id UUID NOT NULL REFERENCES mechanics(id) ON DELETE CASCADE,
  score INT NOT NULL CHECK (score >= 1 AND score <= 5),
  comment TEXT,
  issues TEXT[] DEFAULT '{}',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 8. جدول الإعدادات العامة (Settings - صف واحد)
CREATE TABLE IF NOT EXISTS settings (
  id INT PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  default_commission_amount NUMERIC NOT NULL DEFAULT 50,
  default_tow_fee NUMERIC NOT NULL DEFAULT 120,
  tow_fee_by_zone JSONB DEFAULT '{}'::jsonb,
  min_ratings_for_review INT NOT NULL DEFAULT 5,
  low_rating_threshold NUMERIC NOT NULL DEFAULT 3.5,
  terms_text TEXT NOT NULL,
  support_phone TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- فهارس لتحسين الأداء (Indexes)
CREATE INDEX IF NOT EXISTS idx_requests_status ON requests(status);
CREATE INDEX IF NOT EXISTS idx_requests_public_token ON requests(public_token);
CREATE INDEX IF NOT EXISTS idx_requests_driver_token ON requests(driver_token);
CREATE INDEX IF NOT EXISTS idx_requests_mechanic_id ON requests(mechanic_id);
CREATE INDEX IF NOT EXISTS idx_request_events_request_id ON request_events(request_id);
CREATE INDEX IF NOT EXISTS idx_ratings_mechanic_id ON ratings(mechanic_id);
