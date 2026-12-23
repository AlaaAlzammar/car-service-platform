// src/lib/store.ts
// طبقة إدارة وتخزين البيانات المتكاملة
// تدعم العمل مع Supabase (PostgreSQL) مباشرة مع وضع احتياطي محلي لسهولة التجربة الفورية للمتعلم

import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import {
  ServiceRequest,
  RequestEvent,
  Settings,
  Mechanic,
  TowCompany,
  Rating,
  RequestStatus,
  ActorType,
  CommissionStatus,
} from '@/types/database';
import { canTransitionRequest } from './state-machine';
import { createAdminClient } from './supabase/admin';


const MOCK_DB_PATH = path.join(process.cwd(), '.local-data.json');

// بيانات ابتدائية افتراضية
const defaultSettings: Settings = {
  id: 1,
  default_commission_amount: 50,
  default_tow_fee: 120,
  tow_fee_by_zone: { gaza_center: 120, gaza_outskirts: 150 },
  min_ratings_for_review: 5,
  low_rating_threshold: 3.5,
  terms_text:
    'شروط الخدمة: المنصة وسيط معتمد لتنسيق ونش السحب وورش الصيانة المعتمدة في غزة. الدفع كاش عند الاستلام، وتكلفة الصيانة تدفع للميكانيكي بعد موافقة الزبون.',
  support_phone: '0599123456',
  created_at: new Date().toISOString(),
  updated_at: new Date().toISOString(),
};

interface LocalDB {
  settings: Settings;
  mechanics: Mechanic[];
  tow_companies: TowCompany[];
  requests: ServiceRequest[];
  request_events: RequestEvent[];
  ratings: Rating[];
}

function getInitialDB(): LocalDB {
  return {
    settings: defaultSettings,
    mechanics: [
      {
        id: 'mech-1',
        profile_id: 'prof-mech-1',
        shop_name: 'كراج النصر للصيانة العامة',
        owner_name: 'المعلم سامر عكوبة',
        phone: '0599112244',
        whatsapp: '970599112244',
        city_id: 'city-gaza',
        address: 'غزة - المنطقة الصناعية الشرقية قرب المسلخ',
        lat: 31.4935,
        lng: 34.4710,
        specialties: ['ميكانيك عام', 'محركات وجير', 'صيانة دورية'],
        years_experience: 16,
        description: 'ورشة متخصصة بصيانة محركات الديزل والبنزين وفحص كمبيوتر لجميع السيارات الكورية والألمانية.',
        status: 'approved',
        avg_rating: 4.8,
        ratings_count: 12,
        notes_admin: 'ميكانيكي ممتاز وملتزم بالمواعيد',
        created_at: new Date(Date.now() - 30 * 86400000).toISOString(),
        updated_at: new Date().toISOString(),
      },
      {
        id: 'mech-2',
        profile_id: 'prof-mech-2',
        shop_name: 'مركز الرواد لكهرباء وتكييف السيارات',
        owner_name: 'المهندس رامي المصري',
        phone: '0568223344',
        whatsapp: '970568223344',
        city_id: 'city-gaza',
        address: 'غزة - شارع صلاح الدين قرب مفترق الشجاعية',
        lat: 31.5017,
        lng: 34.4668,
        specialties: ['كهرباء سيارات', 'تكييف وتبريد', 'فحص كمبيوتر وحساسات'],
        years_experience: 11,
        description: 'فحص وتشخيص أعطال الأنظمة الكهربائية والحساسات والتكييف بأحدث أجهزة الفحص.',
        status: 'approved',
        avg_rating: 4.6,
        ratings_count: 8,
        notes_admin: 'دقيق في التشخيص',
        created_at: new Date(Date.now() - 20 * 86400000).toISOString(),
        updated_at: new Date().toISOString(),
      },
      {
        id: 'mech-3',
        profile_id: 'prof-mech-3',
        shop_name: 'ورشة السلام للشاصي والميزان',
        owner_name: 'خالد دويكات',
        phone: '0599334455',
        whatsapp: '970599334455',
        city_id: 'city-gaza',
        address: 'غزة - الرمال',
        lat: 31.5230,
        lng: 34.4430,
        specialties: ['هيئة أمامية', 'ميزان وشاصي', 'فرامل'],
        years_experience: 8,
        description: 'تعديل وفحص الهيئة الأمامية والمساعدات والمكابح.',
        status: 'pending',
        avg_rating: 0,
        ratings_count: 0,
        notes_admin: 'بانتظار المعاينة الميدانية من المشرف',
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      },
    ],
    tow_companies: [
      {
        id: 'tow-1',
        name: 'شركة الأمانة لسحب السيارات (ونش)',
        contact_name: 'أبو خالد الشامي',
        phone: '0599887766',
        whatsapp: '970599887766',
        city_id: 'city-gaza',
        is_active: true,
        notes_admin: 'خدمة سريعة وسيارات ونش هيدروليك حديثة مناسبة للسيارات المنخفضة',
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      },
      {
        id: 'tow-2',
        name: 'ونش القدس السريع - غزة ومحيطها',
        contact_name: 'طارق حلاوة',
        phone: '0569778899',
        whatsapp: '970569778899',
        city_id: 'city-gaza',
        is_active: true,
        notes_admin: 'تغطية لمنطقة الرمال وتل الهوا والأحياء المجاورة',
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      },
    ],
    requests: [],
    request_events: [],
    ratings: [],
  };
}

// وضع الديمو على Vercel: نظام الملفات للقراءة فقط، فنحتفظ بالبيانات في الذاكرة
// انطلاقاً من بيانات تجريبية جاهزة، وتعود لأصلها عند إعادة تشغيل الخادم
const IS_IN_MEMORY_DEMO = Boolean(process.env.VERCEL);
const memoryStore = globalThis as unknown as { __demoDB?: LocalDB };

// قراءة قاعدة البيانات المحلية
function readLocalDB(): LocalDB {
  if (IS_IN_MEMORY_DEMO) {
    if (!memoryStore.__demoDB) {
      memoryStore.__demoDB = getInitialDB();
    }
    return memoryStore.__demoDB;
  }
  try {
    if (!fs.existsSync(MOCK_DB_PATH)) {
      const initial = getInitialDB();
      fs.writeFileSync(MOCK_DB_PATH, JSON.stringify(initial, null, 2), 'utf-8');
      return initial;
    }
    const content = fs.readFileSync(MOCK_DB_PATH, 'utf-8');
    return JSON.parse(content);
  } catch (err) {
    console.error('Error reading local db:', err);
    return getInitialDB();
  }
}

// حفظ قاعدة البيانات المحلية
function writeLocalDB(db: LocalDB) {
  if (IS_IN_MEMORY_DEMO) {
    memoryStore.__demoDB = db;
    return;
  }
  try {
    fs.writeFileSync(MOCK_DB_PATH, JSON.stringify(db, null, 2), 'utf-8');
  } catch (err) {
    console.error('Error writing local db:', err);
  }
}

// هل Supabase معد ومربوط فعلياً؟
function isSupabaseConfigured(): boolean {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  return Boolean(
    url &&
      key &&
      !url.includes('placeholder') &&
      !key.includes('placeholder')
  );
}

// --- العمليات (Operations) ---

export async function getSettings(): Promise<Settings> {
  if (isSupabaseConfigured()) {
    try {
      const supabase = createAdminClient();
      const { data, error } = await supabase.from('settings').select('*').eq('id', 1).single();
      if (!error && data) return data as Settings;
    } catch {}
  }
  const db = readLocalDB();
  return db.settings;
}

export async function updateSettings(updates: Partial<Settings>): Promise<Settings> {
  const db = readLocalDB();
  db.settings = {
    ...db.settings,
    ...updates,
    updated_at: new Date().toISOString(),
  };
  writeLocalDB(db);

  if (isSupabaseConfigured()) {
    try {
      const supabase = createAdminClient();
      await supabase.from('settings').update(updates).eq('id', 1);
    } catch {}
  }

  return db.settings;
}

export async function createServiceRequest(
  input: Omit<
    ServiceRequest,
    | 'id'
    | 'public_token'
    | 'driver_token'
    | 'status'
    | 'commission_amount'
    | 'commission_status'
    | 'tow_fee_total'
    | 'tow_fee_paid'
    | 'estimated_repair_price'
    | 'final_repair_price'
    | 'terms_accepted_at'
    | 'cancel_reason'
    | 'created_at'
    | 'updated_at'
  >
): Promise<ServiceRequest> {
  const settings = await getSettings();
  const db = readLocalDB();

  const id = crypto.randomUUID();
  const public_token = crypto.randomBytes(24).toString('hex');
  const driver_token = crypto.randomBytes(24).toString('hex');
  const now = new Date().toISOString();

  const newRequest: ServiceRequest = {
    ...input,
    id,
    public_token,
    driver_token,
    status: 'new',
    tow_fee_total: settings.default_tow_fee,
    tow_fee_paid: false,
    estimated_repair_price: null,
    final_repair_price: null,
    commission_amount: 0,
    commission_status: 'unbilled',
    terms_accepted_at: now,
    cancel_reason: null,
    created_at: now,
    updated_at: now,
  };

  db.requests.unshift(newRequest);

  // تسجيل حدث إنشاء الطلب
  const event: RequestEvent = {
    id: crypto.randomUUID(),
    request_id: id,
    actor_type: 'customer',
    actor_id: null,
    event_type: 'طلب جديد',
    status_from: null,
    status_to: 'new',
    note: `طلب صيانة للسيارة ${newRequest.car_make} ${newRequest.car_model}`,
    created_at: now,
  };
  db.request_events.push(event);

  writeLocalDB(db);

  if (isSupabaseConfigured()) {
    try {
      const supabase = createAdminClient();
      await supabase.from('requests').insert(newRequest);
      await supabase.from('request_events').insert(event);
    } catch {}
  }

  return newRequest;
}

export async function getRequestByPublicToken(token: string): Promise<ServiceRequest | null> {
  const db = readLocalDB();
  const found = db.requests.find((r) => r.public_token === token);
  return found || null;
}

export async function getRequestByDriverToken(token: string): Promise<ServiceRequest | null> {
  const db = readLocalDB();
  const found = db.requests.find((r) => r.driver_token === token);
  return found || null;
}

export async function getRequestById(id: string): Promise<ServiceRequest | null> {
  const db = readLocalDB();
  const found = db.requests.find((r) => r.id === id);
  return found || null;
}

export async function getAllRequests(): Promise<ServiceRequest[]> {
  const db = readLocalDB();
  return db.requests;
}

export async function getRequestEvents(requestId: string): Promise<RequestEvent[]> {
  const db = readLocalDB();
  return db.request_events
    .filter((e) => e.request_id === requestId)
    .sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime());
}

/**
 * الانتقال بين حالات الطلب مع التحقق الصارم ونسخ العمولة وتسجيل التدقيق
 */
export async function transitionRequest(
  requestId: string,
  toStatus: RequestStatus,
  actor: ActorType,
  actorId: string | null = null,
  note?: string
): Promise<{ success: boolean; request?: ServiceRequest; error?: string }> {
  const db = readLocalDB();
  const req = db.requests.find((r) => r.id === requestId);

  if (!req) {
    return { success: false, error: 'الطلب غير موجود' };
  }

  const check = canTransitionRequest(req.status, toStatus, actor);
  if (!check.allowed) {
    return { success: false, error: check.reason || 'الانتقال غير مسموح' };
  }

  const prevStatus = req.status;
  req.status = toStatus;
  req.updated_at = new Date().toISOString();

  // قاعدة العمل: عند وصول الحالة إلى tow_to_mechanic، يعتبر الزبون قد دفع أجرة السحب للسائق
  if (toStatus === 'tow_to_mechanic') {
    req.tow_fee_paid = true;
  }

  // قاعدة العمل: عند وصول السيارة للورشة at_mechanic، تُنسخ العمولة من الإعدادات فوراً وتثبت
  if (toStatus === 'at_mechanic' && req.commission_amount === 0) {
    req.commission_amount = db.settings.default_commission_amount;
    req.commission_status = 'unbilled';
  }

  if (toStatus === 'cancelled' && note) {
    req.cancel_reason = note;
  }

  // تسجيل في سجل الأحداث
  const event: RequestEvent = {
    id: crypto.randomUUID(),
    request_id: requestId,
    actor_type: actor,
    actor_id: actorId,
    event_type: `تغيير الحالة إلى ${toStatus}`,
    status_from: prevStatus,
    status_to: toStatus,
    note: note || null,
    created_at: new Date().toISOString(),
  };
  db.request_events.push(event);

  writeLocalDB(db);

  return { success: true, request: req };
}

/**
 * تعيين الميكانيكي وشركة السحب للطلب بواسطة المشرف وتأكيد السعر
 */
export async function assignRequestByAdmin(
  requestId: string,
  mechanicId: string,
  towCompanyId: string,
  towFee: number,
  notes?: string
): Promise<{ success: boolean; error?: string }> {
  const db = readLocalDB();
  const req = db.requests.find((r) => r.id === requestId);
  if (!req) return { success: false, error: 'الطلب غير موجود' };

  req.mechanic_id = mechanicId;
  req.tow_company_id = towCompanyId;
  req.tow_fee_total = towFee;
  req.status = 'confirmed';
  req.updated_at = new Date().toISOString();

  const event: RequestEvent = {
    id: crypto.randomUUID(),
    request_id: requestId,
    actor_type: 'admin',
    actor_id: null,
    event_type: 'تعيين الميكانيكي وشركة السحب',
    status_from: 'new',
    status_to: 'confirmed',
    note: notes || `تم تحديد أجرة السحب بمبلغ ${towFee} شيكل`,
    created_at: new Date().toISOString(),
  };
  db.request_events.push(event);

  writeLocalDB(db);
  return { success: true };
}

/**
 * إدخال السعر المتوقع للإصلاح بواسطة الميكانيكي
 */
export async function provideQuote(
  requestId: string,
  estimatedPrice: number,
  notes?: string
): Promise<{ success: boolean; error?: string }> {
  const db = readLocalDB();
  const req = db.requests.find((r) => r.id === requestId);
  if (!req) return { success: false, error: 'الطلب غير موجود' };

  req.estimated_repair_price = estimatedPrice;
  writeLocalDB(db);

  return await transitionRequest(
    requestId,
    'quote_given',
    'mechanic',
    req.mechanic_id,
    notes ? `السعر المتوقع: ${estimatedPrice} شيكل - ${notes}` : `السعر المتوقع: ${estimatedPrice} شيكل`
  );
}

/**
 * إنهاء الإصلاح وإدخال السعر النهائي بواسطة الميكانيكي
 */
export async function finalizeRepair(
  requestId: string,
  finalPrice: number,
  notes?: string
): Promise<{ success: boolean; error?: string }> {
  const db = readLocalDB();
  const req = db.requests.find((r) => r.id === requestId);
  if (!req) return { success: false, error: 'الطلب غير موجود' };

  req.final_repair_price = finalPrice;
  writeLocalDB(db);

  return await transitionRequest(
    requestId,
    'ready',
    'mechanic',
    req.mechanic_id,
    notes ? `الإصلاح انتهى. السعر النهائي: ${finalPrice} شيكل - ${notes}` : `الإصلاح انتهى. السعر النهائي: ${finalPrice} شيكل`
  );
}

/**
 * تسجيل تقييم الزبون للخدمة وإعادة احتساب معدل الميكانيكي
 */
export async function submitRating(
  requestId: string,
  score: number,
  comment?: string | null,
  issues: Rating['issues'] = []
): Promise<{ success: boolean; error?: string }> {
  const db = readLocalDB();
  const req = db.requests.find((r) => r.id === requestId);
  if (!req) return { success: false, error: 'الطلب غير موجود' };
  if (!req.mechanic_id) return { success: false, error: 'لا يوجد ميكانيكي مسند للطلب' };

  // التحقق من عدم وجود تقييم مسبق لنفس الطلب
  const existing = db.ratings.find((r) => r.request_id === requestId);
  if (existing) {
    return { success: false, error: 'تم تقييم هذا الطلب مسبقاً' };
  }

  const newRating: Rating = {
    id: crypto.randomUUID(),
    request_id: requestId,
    mechanic_id: req.mechanic_id,
    score,
    comment: comment || null,
    issues,
    created_at: new Date().toISOString(),
  };
  db.ratings.push(newRating);

  // تحديث معدل الميكانيكي
  const mech = db.mechanics.find((m) => m.id === req.mechanic_id);
  if (mech) {
    const mechRatings = db.ratings.filter((r) => r.mechanic_id === mech.id);
    mech.ratings_count = mechRatings.length;
    const sum = mechRatings.reduce((acc, curr) => acc + curr.score, 0);
    mech.avg_rating = Number((sum / mechRatings.length).toFixed(1));
  }

  // تحويل حالة الطلب تلقائياً إلى مكتمل completed
  req.status = 'completed';
  req.updated_at = new Date().toISOString();

  const event: RequestEvent = {
    id: crypto.randomUUID(),
    request_id: requestId,
    actor_type: 'customer',
    actor_id: null,
    event_type: 'تقييم الخدمة واكتمال الطلب',
    status_from: 'delivered',
    status_to: 'completed',
    note: `التقييم: ${score}/5 نجوم`,
    created_at: new Date().toISOString(),
  };
  db.request_events.push(event);

  writeLocalDB(db);
  return { success: true };
}

export async function updateCommissionStatus(
  requestId: string,
  status: CommissionStatus
): Promise<{ success: boolean; error?: string }> {
  const db = readLocalDB();
  const req = db.requests.find((r) => r.id === requestId);
  if (!req) return { success: false, error: 'الطلب غير موجود' };
  req.commission_status = status;
  req.updated_at = new Date().toISOString();
  writeLocalDB(db);

  if (isSupabaseConfigured()) {
    try {
      const supabase = createAdminClient();
      await supabase
        .from('requests')
        .update({ commission_status: status })
        .eq('id', requestId);
    } catch {}
  }

  return { success: true };
}

export async function getMechanics(): Promise<Mechanic[]> {
  const db = readLocalDB();
  return db.mechanics;
}

export async function getTowCompanies(): Promise<TowCompany[]> {
  const db = readLocalDB();
  return db.tow_companies;
}

export async function getRatings(): Promise<Rating[]> {
  const db = readLocalDB();
  return db.ratings;
}
