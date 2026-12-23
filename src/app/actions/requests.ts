// src/app/actions/requests.ts
'use server';

import { revalidatePath } from 'next/cache';
import {
  createServiceRequest,
  transitionRequest,
  getRequestByPublicToken,
} from '@/lib/store';
import { createServiceRequestSchema, cancelRequestSchema } from '@/lib/validations';
import { checkRateLimit } from '@/lib/rate-limiter';

export async function submitOrderAction(formData: FormData) {
  try {
    const rawData = {
      website_honeypot: formData.get('website_honeypot')?.toString() || '',
      customer_name: formData.get('customer_name')?.toString() || '',
      customer_phone: formData.get('customer_phone')?.toString() || '',
      pickup_address: formData.get('pickup_address')?.toString() || '',
      pickup_lat: formData.get('pickup_lat') ? Number(formData.get('pickup_lat')) : null,
      pickup_lng: formData.get('pickup_lng') ? Number(formData.get('pickup_lng')) : null,
      pickup_notes: formData.get('pickup_notes')?.toString() || null,
      car_make: formData.get('car_make')?.toString() || '',
      car_model: formData.get('car_model')?.toString() || '',
      car_year: formData.get('car_year') ? Number(formData.get('car_year')) : null,
      plate_number: formData.get('plate_number')?.toString() || null,
      problem_description: formData.get('problem_description')?.toString() || '',
      can_drive: formData.get('can_drive') === 'true',
      terms_accepted: formData.get('terms_accepted') === 'true',
    };

    // 1. فحص Zod
    const validated = createServiceRequestSchema.safeParse(rawData);
    if (!validated.success) {
      const firstError = validated.error.errors[0]?.message || 'بيانات غير صالحة';
      return { success: false, error: firstError };
    }

    // 2. فحص حد الطلبات (Rate limit)
    const rateCheck = checkRateLimit('local-ip', rawData.customer_phone);
    if (!rateCheck.allowed) {
      return { success: false, error: rateCheck.reason };
    }

    // 3. إنشاء الطلب
    const request = await createServiceRequest({
      customer_name: validated.data.customer_name,
      customer_phone: validated.data.customer_phone,
      pickup_address: validated.data.pickup_address,
      pickup_lat: validated.data.pickup_lat ?? null,
      pickup_lng: validated.data.pickup_lng ?? null,
      pickup_notes: validated.data.pickup_notes ?? null,
      car_make: validated.data.car_make,
      car_model: validated.data.car_model,
      car_year: validated.data.car_year ?? null,
      plate_number: validated.data.plate_number ?? null,
      problem_description: validated.data.problem_description,
      can_drive: validated.data.can_drive,
      city_id: 'city-gaza',
      mechanic_id: null,
      tow_company_id: null,
    });

    return { success: true, public_token: request.public_token };
  } catch (err: any) {
    console.error('Error submitting order:', err);
    return { success: false, error: 'حدث خطأ أثناء حفظ الطلب، يرجى المحاولة ثانية' };
  }
}

export async function approveQuoteAction(publicToken: string) {
  try {
    const req = await getRequestByPublicToken(publicToken);
    if (!req) return { success: false, error: 'الطلب غير موجود' };

    const result = await transitionRequest(
      req.id,
      'in_repair',
      'customer',
      null,
      'موافقة الزبون على السعر التقديري وبدء الإصلاح'
    );

    revalidatePath(`/track/${publicToken}`);
    return result;
  } catch (err: any) {
    return { success: false, error: err.message };
  }
}

export async function cancelCustomerOrderAction(publicToken: string, reason: string) {
  try {
    const validated = cancelRequestSchema.safeParse({ reason });
    if (!validated.success) {
      return { success: false, error: validated.error.errors[0].message };
    }

    const req = await getRequestByPublicToken(publicToken);
    if (!req) return { success: false, error: 'الطلب غير موجود' };

    const result = await transitionRequest(
      req.id,
      'cancelled',
      'customer',
      null,
      `إلغاء من قبل الزبون: ${validated.data.reason}`
    );

    revalidatePath(`/track/${publicToken}`);
    return result;
  } catch (err: any) {
    return { success: false, error: err.message };
  }
}
