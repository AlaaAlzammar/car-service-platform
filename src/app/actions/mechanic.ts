// src/app/actions/mechanic.ts
'use server';

import { revalidatePath } from 'next/cache';
import { transitionRequest, provideQuote, finalizeRepair, getRequestById } from '@/lib/store';
import { provideQuoteSchema, finalizeRepairSchema } from '@/lib/validations';

export async function mechanicReceiveCarAction(requestId: string, mechanicId: string) {
  try {
    const result = await transitionRequest(
      requestId,
      'at_mechanic',
      'mechanic',
      mechanicId,
      'الميكانيكي: تم استلام السيارة في الورشة وتسجيل العمولة'
    );
    revalidatePath(`/mechanic`);
    revalidatePath(`/mechanic/requests/${requestId}`);
    return result;
  } catch (err: any) {
    return { success: false, error: err.message };
  }
}

export async function mechanicSubmitQuoteAction(
  requestId: string,
  estimatedPrice: number,
  notes?: string
) {
  try {
    const validated = provideQuoteSchema.safeParse({
      estimated_repair_price: estimatedPrice,
      notes,
    });
    if (!validated.success) {
      return { success: false, error: validated.error.errors[0].message };
    }

    const result = await provideQuote(
      requestId,
      validated.data.estimated_repair_price,
      validated.data.notes
    );

    revalidatePath(`/mechanic`);
    revalidatePath(`/mechanic/requests/${requestId}`);
    return result;
  } catch (err: any) {
    return { success: false, error: err.message };
  }
}

export async function mechanicFinalizeRepairAction(
  requestId: string,
  finalPrice: number,
  notes?: string
) {
  try {
    const validated = finalizeRepairSchema.safeParse({
      final_repair_price: finalPrice,
      notes,
    });
    if (!validated.success) {
      return { success: false, error: validated.error.errors[0].message };
    }

    const result = await finalizeRepair(
      requestId,
      validated.data.final_repair_price,
      validated.data.notes
    );

    revalidatePath(`/mechanic`);
    revalidatePath(`/mechanic/requests/${requestId}`);
    return result;
  } catch (err: any) {
    return { success: false, error: err.message };
  }
}
