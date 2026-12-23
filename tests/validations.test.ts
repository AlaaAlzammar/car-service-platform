// tests/validations.test.ts
import { describe, it, expect } from 'vitest';
import {
  phoneSchema,
  createServiceRequestSchema,
  provideQuoteSchema,
  createRatingSchema,
} from '../src/lib/validations';

describe('Input Validations & Zod Schemas (التحقق من صحة المدخلات)', () => {
  describe('رقم الهاتف الفلسطيني (05XXXXXXXX)', () => {
    it('يقبل أرقام الهواتف الفلسطينية الصحيحة', () => {
      expect(phoneSchema.safeParse('0599123456').success).toBe(true);
      expect(phoneSchema.safeParse('0568987654').success).toBe(true);
      expect(phoneSchema.safeParse(' 0599112233 ').success).toBe(true);
    });

    it('يرفض الأرقام غير الفلسطينية أو غير مكتملة الخانات', () => {
      expect(phoneSchema.safeParse('0499123456').success).toBe(false);
      expect(phoneSchema.safeParse('059912345').success).toBe(false);
      expect(phoneSchema.safeParse('05991234567').success).toBe(false);
      expect(phoneSchema.safeParse('abcdefghij').success).toBe(false);
    });
  });

  describe('نموذج طلب الخدمة (createServiceRequestSchema)', () => {
    const validData = {
      customer_name: 'أحمد محمود',
      customer_phone: '0599112233',
      pickup_address: 'غزة - الرمال قرب الدوار',
      car_make: 'هيونداي',
      car_model: 'أكسنت',
      car_year: 2018,
      problem_description: 'محرك السيارة لا يدور وتخرج رائحة وقود',
      can_drive: false,
      terms_accepted: true,
      website_honeypot: '',
    };

    it('يقبل البيانات المستوفية للشروط', () => {
      const result = createServiceRequestSchema.safeParse(validData);
      expect(result.success).toBe(true);
    });

    it('يرفض الطلب إذا تم تعبئة حقل Honeypot (حماية من البوت)', () => {
      const spamData = {
        ...validData,
        website_honeypot: 'http://spam-link.com',
      };
      const result = createServiceRequestSchema.safeParse(spamData);
      expect(result.success).toBe(false);
    });

    it('يرفض الطلب إذا لم يتم الموافقة على الشروط', () => {
      const dataWithoutTerms = {
        ...validData,
        terms_accepted: false,
      };
      const result = createServiceRequestSchema.safeParse(dataWithoutTerms);
      expect(result.success).toBe(false);
    });
  });

  describe('نموذج تسعير الميكانيكي (provideQuoteSchema)', () => {
    it('يقبل الأسعار الإيجابية الصحيحة', () => {
      const result = provideQuoteSchema.safeParse({
        estimated_repair_price: 350,
        notes: 'تبديل سلف وفحص دينامو',
      });
      expect(result.success).toBe(true);
    });

    it('يرفض القيم الصفرية أو السالبة', () => {
      expect(provideQuoteSchema.safeParse({ estimated_repair_price: 0 }).success).toBe(false);
      expect(provideQuoteSchema.safeParse({ estimated_repair_price: -50 }).success).toBe(false);
    });
  });

  describe('نموذج التقييم (createRatingSchema)', () => {
    it('يقبل درجات التقييم من 1 إلى 5', () => {
      expect(createRatingSchema.safeParse({ score: 5, issues: [] }).success).toBe(true);
      expect(createRatingSchema.safeParse({ score: 1, issues: ['late'] }).success).toBe(true);
      expect(createRatingSchema.safeParse({ score: 0 }).success).toBe(false);
      expect(createRatingSchema.safeParse({ score: 6 }).success).toBe(false);
    });
  });
});
