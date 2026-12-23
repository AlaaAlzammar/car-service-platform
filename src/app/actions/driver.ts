// src/app/actions/driver.ts
'use server';

import { revalidatePath } from 'next/cache';
import { getRequestByDriverToken, transitionRequest } from '@/lib/store';
import { RequestStatus } from '@/types/database';

export async function advanceDriverStepAction(driverToken: string, targetStatus: RequestStatus) {
  try {
    const req = await getRequestByDriverToken(driverToken);
    if (!req) return { success: false, error: 'الرابط السحري غير صالح أو منتهي الصلاحية' };

    let note = '';
    if (targetStatus === 'tow_to_mechanic') {
      note = 'السائق: تم استلام السيارة من الزبون وتحصيل أجرة السحب كاش.';
    } else if (targetStatus === 'at_mechanic') {
      note = 'السائق: تم تسليم السيارة لورشة الميكانيكي بنجاح.';
    } else if (targetStatus === 'tow_to_customer') {
      note = 'السائق: تم استلام السيارة من الورشة بعد الإصلاح وفي الطريق لإعادتها للزبون.';
    } else if (targetStatus === 'delivered') {
      note = 'السائق: تم تسليم السيارة لباب بيت الزبون بنجاح.';
    }

    const result = await transitionRequest(req.id, targetStatus, 'driver', null, note);
    revalidatePath(`/driver/${driverToken}`);
    return result;
  } catch (err: any) {
    return { success: false, error: err.message || 'حدث خطأ' };
  }
}
