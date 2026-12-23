// src/lib/validations.ts
// مخططات التحقق من المدخلات باستخدام Zod

import { z } from 'zod';

// التحقق من صيغة الهاتف الفلسطيني: 05XXXXXXXX (عشر خانات تبدأ بـ 05)
export const palestinianPhoneRegex = /^05[69]\d{7}$|^05\d{8}$/;

export const phoneSchema = z
  .string()
  .trim()
  .regex(palestinianPhoneRegex, {
    message: 'يرجى إدخال رقم هاتف فلسطيني صحيح يبدأ بـ 05 (مثال: 0599123456)',
  });

// 1. نموذج طلب الخدمة من الزبون
export const createServiceRequestSchema = z.object({
  // حقل المصيدة لمنع روبوتات الإزعاج (Honeypot) - يجب أن يبقى فارغاً
  website_honeypot: z.string().max(0, { message: 'طلب غير صالح' }).optional().or(z.literal('')),
  
  customer_name: z
    .string()
    .trim()
    .min(3, { message: 'يرجى كتابة الاسم كاملاً (3 أحرف على الأقل)' })
    .max(100, { message: 'الاسم طويل جداً' }),
  customer_phone: phoneSchema,
  pickup_address: z
    .string()
    .trim()
    .min(5, { message: 'يرجى كتابة عنوان استلام واضح في غزة' })
    .max(250, { message: 'العنوان طويل جداً' }),
  pickup_lat: z.number().nullable().optional(),
  pickup_lng: z.number().nullable().optional(),
  pickup_notes: z.string().trim().max(500).optional().nullable(),
  
  car_make: z
    .string()
    .trim()
    .min(2, { message: 'يرجى تحديد نوع الشركة المصنعة للسيارة (مثال: هيونداي، فولكسفاغن)' }),
  car_model: z
    .string()
    .trim()
    .min(1, { message: 'يرجى تحديد موديل السيارة (مثال: أكسنت، جولف)' }),
  car_year: z
    .number()
    .int()
    .min(1980, { message: 'سنة الصنع غير صحيحة' })
    .max(new Date().getFullYear() + 1, { message: 'سنة الصنع غير صحيحة' })
    .optional()
    .nullable(),
  plate_number: z.string().trim().max(20).optional().nullable(),
  problem_description: z
    .string()
    .trim()
    .min(5, { message: 'يرجى كتابة وصف مختصر للعطل (5 أحرف على الأقل)' })
    .max(1000, { message: 'الوصف طويل جداً' }),
  can_drive: z.boolean().default(false),
  
  terms_accepted: z.literal(true, {
    errorMap: () => ({ message: 'يجب الموافقة على شروط الخدمة وسياسة النقل' }),
  }),
});

export type CreateServiceRequestInput = z.infer<typeof createServiceRequestSchema>;

// 2. نموذج تقديم السعر المتوقع من الميكانيكي
export const provideQuoteSchema = z.object({
  estimated_repair_price: z
    .number({ invalid_type_error: 'يرجى إدخال مبلغ صحيح' })
    .positive({ message: 'يجب أن يكون السعر المتوقع أكبر من صفر' }),
  notes: z.string().trim().max(500).optional(),
});

export type ProvideQuoteInput = z.infer<typeof provideQuoteSchema>;

// 3. نموذج إدخال السعر النهائي بعد إتمام الإصلاح
export const finalizeRepairSchema = z.object({
  final_repair_price: z
    .number({ invalid_type_error: 'يرجى إدخال مبلغ صحيح' })
    .positive({ message: 'يجب أن يكون السعر النهائي أكبر من صفر' }),
  notes: z.string().trim().max(500).optional(),
});

export type FinalizeRepairInput = z.infer<typeof finalizeRepairSchema>;

// 4. نموذج تقييم الزبون للخدمة بعد التسليم
export const createRatingSchema = z.object({
  score: z
    .number({ invalid_type_error: 'يرجى اختيار التقييم' })
    .int()
    .min(1, { message: 'الحد الأدنى للتقييم هو 1' })
    .max(5, { message: 'الحد الأقصى للتقييم هو 5' }),
  comment: z.string().trim().max(1000).optional().nullable(),
  issues: z
    .array(z.enum(['late', 'overpriced', 'poor_quality', 'damage', 'rude']))
    .default([]),
});

export type CreateRatingInput = z.infer<typeof createRatingSchema>;

// 5. نموذج إلغاء الطلب مع السبب
export const cancelRequestSchema = z.object({
  reason: z
    .string()
    .trim()
    .min(3, { message: 'يرجى توضيح سبب الإلغاء (3 أحرف على الأقل)' })
    .max(500),
});

export type CancelRequestInput = z.infer<typeof cancelRequestSchema>;
