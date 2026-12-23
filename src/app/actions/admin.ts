// src/app/actions/admin.ts
'use server';

import { revalidatePath } from 'next/cache';
import {
  assignRequestByAdmin,
  transitionRequest,
  updateSettings,
  updateCommissionStatus,
  getRequestById,
  getAllRequests,
} from '@/lib/store';
import { RequestStatus, MechanicStatus, CommissionStatus } from '@/types/database';

export async function adminAssignOrderAction(
  requestId: string,
  mechanicId: string,
  towCompanyId: string,
  towFee: number,
  notes?: string
) {
  try {
    const res = await assignRequestByAdmin(requestId, mechanicId, towCompanyId, towFee, notes);
    revalidatePath('/admin');
    revalidatePath(`/admin/requests/${requestId}`);
    return res;
  } catch (err: any) {
    return { success: false, error: err.message };
  }
}

export async function adminOverrideStatusAction(
  requestId: string,
  targetStatus: RequestStatus,
  note?: string
) {
  try {
    const res = await transitionRequest(requestId, targetStatus, 'admin', null, note || 'تعديل يدوي من المشرف');
    revalidatePath('/admin');
    revalidatePath(`/admin/requests/${requestId}`);
    return res;
  } catch (err: any) {
    return { success: false, error: err.message };
  }
}

export async function adminUpdateSettingsAction(formData: FormData): Promise<void> {
  const default_commission_amount = Number(formData.get('default_commission_amount')) || 50;
  const default_tow_fee = Number(formData.get('default_tow_fee')) || 120;
  const support_phone = formData.get('support_phone')?.toString() || '0599123456';
  const terms_text = formData.get('terms_text')?.toString() || '';

  await updateSettings({
    default_commission_amount,
    default_tow_fee,
    support_phone,
    terms_text,
  });

  revalidatePath('/admin/settings');
  revalidatePath('/request');
  revalidatePath('/terms');
}

export async function adminUpdateCommissionStatusAction(
  requestId: string,
  status: CommissionStatus
) {
  try {
    const res = await updateCommissionStatus(requestId, status);
    try {
      revalidatePath('/admin/commissions');
    } catch {}
    return res;
  } catch (err: any) {
    return { success: false, error: err.message };
  }
}
