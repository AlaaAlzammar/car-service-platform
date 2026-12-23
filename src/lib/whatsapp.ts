// src/lib/whatsapp.ts
// أدوات توليد روابط واتساب الجاهزة (wa.me)

/**
 * تحويل رقم الهاتف الفلسطيني المحلي إلى صيغة دولية ملائمة لواتساب
 * مثال: 0599123456 -> 970599123456
 */
export function formatPhoneForWhatsApp(phone: string): string {
  const cleaned = phone.replace(/\D/g, '');
  if (cleaned.startsWith('05')) {
    return '970' + cleaned.substring(1);
  }
  if (cleaned.startsWith('5')) {
    return '970' + cleaned;
  }
  return cleaned;
}

/**
 * توليد رابط واتساب مع رسالة مسبقة التجهيز
 */
export function generateWhatsAppUrl(phone: string, message: string): string {
  const formattedPhone = formatPhoneForWhatsApp(phone);
  const encodedText = encodeURIComponent(message.trim());
  return `https://wa.me/${formattedPhone}?text=${encodedText}`;
}

/**
 * رسالة واتساب للزبون تتضمن رابط التتبع
 */
export function createCustomerWhatsAppMessage(
  customerName: string,
  trackingUrl: string,
  carInfo: string
): string {
  return `مرحباً ${customerName}،
تم استلام وتأكيد طلب صيانة ونقل سيارتك (${carInfo}) عبر منصتنا في غزة.
يمكنك متابعة حالة سيارتك وخطوات السحب والإصلاح لحظة بلحظة عبر الرابط التالي:
${trackingUrl}

فريق الدعم في خدمتك دائماً!`;
}

/**
 * رسالة واتساب لسائق السحب تتضمن الرابط السحري وتفاصيل المهمة
 */
export function createDriverWhatsAppMessage(
  driverName: string,
  magicLinkUrl: string,
  pickupAddress: string,
  customerPhone: string,
  carInfo: string,
  towFee: number
): string {
  return `مرحباً ${driverName}،
لديك مهمة سحب سيارة جديدة (${carInfo}).
العنوان: ${pickupAddress}
رقم هاتف الزبون: ${customerPhone}
المبلغ المطلوب تحصيله كاش (أجرة السحب): ${towFee} شيكل

يرجى الضغط على الرابط السحري التالي لتسجيل تأكيد الاستلام والتسليم:
${magicLinkUrl}`;
}

/**
 * رسالة واتساب للميكانيكي عند إسناد سيارة لورشته
 */
export function createMechanicWhatsAppMessage(
  mechanicName: string,
  carInfo: string,
  problemDescription: string,
  dashboardUrl: string
): string {
  return `مرحباً ${mechanicName}،
تم إسناد سيارة جديدة لورشتكم (${carInfo}).
العطل المبلغ عنه: ${problemDescription}
يرجى فتح لوحة التحكم بعد فحص السيارة لإدخال السعر المتوقع للإصلاح:
${dashboardUrl}`;
}
