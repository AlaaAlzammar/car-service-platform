// src/lib/state-machine.ts
// آلة حالات الطلب وقواعد الانتقال المعتمدة

import { RequestStatus, ActorType } from '@/types/database';

export interface TransitionRule {
  from: RequestStatus;
  to: RequestStatus;
  allowedActors: ActorType[];
  description: string;
}

// جدول الانتقالات المصرح بها
export const ALLOWED_TRANSITIONS: TransitionRule[] = [
  {
    from: 'new',
    to: 'confirmed',
    allowedActors: ['admin'],
    description: 'المشرف يراجع الطلب ويعين الميكانيكي وشركة السحب ويؤكد السعر',
  },
  {
    from: 'confirmed',
    to: 'tow_to_mechanic',
    allowedActors: ['driver', 'admin'],
    description: 'السائق يستلم السيارة من الزبون ويحصل أجرة السحب',
  },
  {
    from: 'tow_to_mechanic',
    to: 'at_mechanic',
    allowedActors: ['mechanic', 'admin'],
    description: 'الميكانيكي يستلم السيارة في الورشة ويتم تسجيل العمولة',
  },
  {
    from: 'at_mechanic',
    to: 'quote_given',
    allowedActors: ['mechanic', 'admin'],
    description: 'الميكانيكي يدخل السعر المتوقع بعد فحص السيارة',
  },
  {
    from: 'quote_given',
    to: 'in_repair',
    allowedActors: ['customer', 'admin'],
    description: 'موافقة الزبون على السعر وبدء الإصلاح',
  },
  {
    from: 'in_repair',
    to: 'ready',
    allowedActors: ['mechanic', 'admin'],
    description: 'الميكانيكي ينهي أعمال الإصلاح',
  },
  {
    from: 'ready',
    to: 'tow_to_customer',
    allowedActors: ['driver', 'admin'],
    description: 'السائق يستلم السيارة من الميكانيكي لإرجاعها',
  },
  {
    from: 'tow_to_customer',
    to: 'delivered',
    allowedActors: ['driver', 'admin'],
    description: 'السائق يسلم السيارة إلى باب بيت الزبون',
  },
  {
    from: 'delivered',
    to: 'completed',
    allowedActors: ['customer', 'system', 'admin'],
    description: 'الزبون يقيم الخدمة أو يمر 7 أيام على التسليم',
  },
];

// التحقق من إمكانية الانتقال
export function canTransitionRequest(
  currentStatus: RequestStatus,
  targetStatus: RequestStatus,
  actor: ActorType
): { allowed: boolean; reason?: string } {
  // 1. لا يمكن الانتقال إلى نفس الحالة
  if (currentStatus === targetStatus) {
    return { allowed: false, reason: 'الطلب في هذه الحالة بالفعل' };
  }

  // 2. إذا كان الطلب مكتملاً أو ملغياً
  if (currentStatus === 'completed' || currentStatus === 'cancelled') {
    return { allowed: false, reason: 'لا يمكن تغيير حالة طلب مكتمل أو ملغي' };
  }

  // 3. التعامل مع حالة الإلغاء (cancelled)
  if (targetStatus === 'cancelled') {
    // الزبون يمكنه الإلغاء فقط عندما يكون الطلب 'new' (قبل التأكيد confirmed)
    if (actor === 'customer') {
      if (currentStatus === 'new') {
        return { allowed: true };
      }
      return {
        allowed: false,
        reason: 'لا يمكن للزبون إلغاء الطلب بعد تأكيده وتعيين الونش. يرجى التواصل مع الإدارة.',
      };
    }

    // المشرف يمكنه الإلغاء في أي حالة قبل التسليم (delivered)
    if (actor === 'admin') {
      if (currentStatus !== 'delivered') {
        return { allowed: true };
      }
      return { allowed: false, reason: 'لا يمكن إلغاء الطلب بعد تسليمه للزبون' };
    }

    return { allowed: false, reason: 'ليس لديك صلاحية لإلغاء هذا الطلب' };
  }

  // 4. صلاحيات المشرف الاستثنائية: المشرف مسموح له بالقفز أو التعديل كاستثناء
  if (actor === 'admin') {
    return { allowed: true };
  }

  // 5. فحص المسار الطبيعي للأدوار الأخرى
  const matchingRule = ALLOWED_TRANSITIONS.find(
    (rule) => rule.from === currentStatus && rule.to === targetStatus
  );

  if (!matchingRule) {
    return {
      allowed: false,
      reason: `غير مسموح بالانتقال المباشر من ${currentStatus} إلى ${targetStatus}`,
    };
  }

  if (!matchingRule.allowedActors.includes(actor)) {
    return {
      allowed: false,
      reason: `الدور (${actor}) ليس لديه صلاحية تحويل الحالة إلى ${targetStatus}`,
    };
  }

  return { allowed: true };
}

// دالة مساعدة لمعرفة الحالات القابلة للانتقال للمستخدم الحالي
export function getNextPossibleStatuses(
  currentStatus: RequestStatus,
  actor: ActorType
): RequestStatus[] {
  const next: RequestStatus[] = [];

  for (const rule of ALLOWED_TRANSITIONS) {
    if (rule.from === currentStatus && rule.allowedActors.includes(actor)) {
      next.push(rule.to);
    }
  }

  if (canTransitionRequest(currentStatus, 'cancelled', actor).allowed) {
    next.push('cancelled');
  }

  return next;
}

// العناوين العربية لكل حالة للعرض في واجهات المستخدم
export const STATUS_LABELS_AR: Record<RequestStatus, string> = {
  new: 'طلب جديد',
  confirmed: 'تم التأكيد وتعيين الورشة والونش',
  tow_to_mechanic: 'الونش استلم السيارة متجهاً للورشة',
  at_mechanic: 'السيارة في الورشة بانتظار الفحص',
  quote_given: 'تم الفحص وبانتظار موافقة الزبون على السعر',
  in_repair: 'جاري الإصلاح في الورشة',
  ready: 'تم الإصلاح وجاهزة للإرجاع',
  tow_to_customer: 'الونش استلم السيارة لإعادتها للزبون',
  delivered: 'تم تسليم السيارة للزبون',
  completed: 'مكتمل بنجاح',
  cancelled: 'ملغي',
};
