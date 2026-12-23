// tests/whatsapp.test.ts
import { describe, it, expect } from 'vitest';
import { formatPhoneForWhatsApp, generateWhatsAppUrl } from '../src/lib/whatsapp';

describe('WhatsApp Link Utilities (روابط واتساب)', () => {
  it('يحول رقم الهاتف الفلسطيني المحلي إلى صيغة دولية صحيحة تبدأ بـ 970', () => {
    expect(formatPhoneForWhatsApp('0599123456')).toBe('970599123456');
    expect(formatPhoneForWhatsApp('0568112233')).toBe('970568112233');
  });

  it('يولد رابط wa.me مشفر ونظيف مع النص المسبق', () => {
    const url = generateWhatsAppUrl('0599123456', 'مرحباً بك، رابط تتبع سيارتك: http://localhost:3000/track/xyz');
    expect(url).toContain('https://wa.me/970599123456?text=');
    expect(url).toContain('%D9%85%D8%B1%D8%AD%D8%A8%D8%A7%D9%8B');
  });
});
