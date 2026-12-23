// src/lib/rate-limiter.ts
// حماية بسيطة وفعالة ضد الإزعاج وتكرار الطلبات (Rate Limiting)

interface RateLimitRecord {
  count: number;
  resetAt: number;
}

// تخزين في الذاكرة (In-memory store) للحد من الطلبات
const ipLimitStore = new Map<string, RateLimitRecord>();
const phoneLimitStore = new Map<string, RateLimitRecord>();

// تنظيف دوري للذاكرة كل ساعة
if (typeof setInterval !== 'undefined') {
  setInterval(() => {
    const now = Date.now();
    ipLimitStore.forEach((record, key) => {
      if (now > record.resetAt) ipLimitStore.delete(key);
    });
    phoneLimitStore.forEach((record, key) => {
      if (now > record.resetAt) phoneLimitStore.delete(key);
    });
  }, 60 * 60 * 1000);
}

/**
 * فحص وتطبيق حد الطلبات:
 * - 3 طلبات في الساعة لكل عنوان IP
 * - 3 طلبات في اليوم لكل رقم هاتف
 */
export function checkRateLimit(
  ip: string,
  phone: string
): { allowed: boolean; reason?: string } {
  const now = Date.now();
  const ONE_HOUR = 60 * 60 * 1000;
  const ONE_DAY = 24 * 60 * 60 * 1000;

  // 1. فحص حد الـ IP (3 طلبات / ساعة)
  const ipKey = `ip_${ip || 'unknown'}`;
  const ipRecord = ipLimitStore.get(ipKey);

  if (ipRecord && now < ipRecord.resetAt) {
    if (ipRecord.count >= 3) {
      const waitMinutes = Math.ceil((ipRecord.resetAt - now) / 60000);
      return {
        allowed: false,
        reason: `تم تجاوز الحد المسموح به من الطلبات لهذا الجهاز (3 طلبات / ساعة). يرجى المحاولة بعد ${waitMinutes} دقيقة.`,
      };
    }
    ipRecord.count += 1;
  } else {
    ipLimitStore.set(ipKey, { count: 1, resetAt: now + ONE_HOUR });
  }

  // 2. فحص حد الهاتف (3 طلبات / يوم)
  const phoneKey = `phone_${phone.trim()}`;
  const phoneRecord = phoneLimitStore.get(phoneKey);

  if (phoneRecord && now < phoneRecord.resetAt) {
    if (phoneRecord.count >= 3) {
      return {
        allowed: false,
        reason:
          'تم تقديم 3 طلبات لهذا الرقم اليوم بالفعل. في حال كان لديك استفسار يرجى التواصل مع الدعم مباشرة.',
      };
    }
    phoneRecord.count += 1;
  } else {
    phoneLimitStore.set(phoneKey, { count: 1, resetAt: now + ONE_DAY });
  }

  return { allowed: true };
}
