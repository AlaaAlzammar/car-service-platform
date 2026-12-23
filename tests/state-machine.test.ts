// tests/state-machine.test.ts
import { describe, it, expect } from 'vitest';
import { canTransitionRequest, getNextPossibleStatuses } from '../src/lib/state-machine';

describe('State Machine & Transitions (آلة الحالات وانتقالات الطلب)', () => {
  it('يسمح للمشرف (Admin) بنقل الطلب من new إلى confirmed', () => {
    const result = canTransitionRequest('new', 'confirmed', 'admin');
    expect(result.allowed).toBe(true);
  });

  it('يمنع الزبون من نقل الطلب من new إلى confirmed', () => {
    const result = canTransitionRequest('new', 'confirmed', 'customer');
    expect(result.allowed).toBe(false);
  });

  it('يسمح لسائق السحب (Driver) بنقل الطلب من confirmed إلى tow_to_mechanic', () => {
    const result = canTransitionRequest('confirmed', 'tow_to_mechanic', 'driver');
    expect(result.allowed).toBe(true);
  });

  it('يسمح للميكانيكي (Mechanic) بتأكيد استلام السيارة في الورشة at_mechanic', () => {
    const result = canTransitionRequest('tow_to_mechanic', 'at_mechanic', 'mechanic');
    expect(result.allowed).toBe(true);
  });

  it('يسمح للزبون أو المشرف بالموافقة على السعر ونقل الحالة من quote_given إلى in_repair', () => {
    const customerResult = canTransitionRequest('quote_given', 'in_repair', 'customer');
    expect(customerResult.allowed).toBe(true);

    const adminResult = canTransitionRequest('quote_given', 'in_repair', 'admin');
    expect(adminResult.allowed).toBe(true);
  });

  it('يسمح للزبون بإلغاء الطلب فقط عندما تكون الحالة new', () => {
    // مسموح في حالة new
    const allowCancel = canTransitionRequest('new', 'cancelled', 'customer');
    expect(allowCancel.allowed).toBe(true);

    // ممنوع بعد تأكيد الطلب
    const blockCancel = canTransitionRequest('confirmed', 'cancelled', 'customer');
    expect(blockCancel.allowed).toBe(false);
    expect(blockCancel.reason).toContain('لا يمكن للزبون إلغاء الطلب بعد تأكيده');
  });

  it('يسمح للمشرف بإلغاء الطلب قبل التسليم delivered فقط', () => {
    expect(canTransitionRequest('in_repair', 'cancelled', 'admin').allowed).toBe(true);
    expect(canTransitionRequest('ready', 'cancelled', 'admin').allowed).toBe(true);
    expect(canTransitionRequest('delivered', 'cancelled', 'admin').allowed).toBe(false);
    expect(canTransitionRequest('completed', 'cancelled', 'admin').allowed).toBe(false);
  });

  it('يعيد قائمة الحالات التالية الممكنة للدور المحدد بدقة', () => {
    const nextForMechanic = getNextPossibleStatuses('at_mechanic', 'mechanic');
    expect(nextForMechanic).toContain('quote_given');
    expect(nextForMechanic).not.toContain('in_repair');
  });
});
