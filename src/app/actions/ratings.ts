// src/app/actions/ratings.ts
'use server';

import { revalidatePath } from 'next/cache';
import { submitRating, getRequestByPublicToken } from '@/lib/store';
import { createRatingSchema } from '@/lib/validations';
import { RatingIssue } from '@/types/database';

export async function submitRatingAction(
  publicToken: string,
  score: number,
  comment?: string | null,
  issues: RatingIssue[] = []
) {
  try {
    const validated = createRatingSchema.safeParse({ score, comment, issues });
    if (!validated.success) {
      return { success: false, error: validated.error.errors[0].message };
    }

    const req = await getRequestByPublicToken(publicToken);
    if (!req) return { success: false, error: 'الطلب غير موجود' };

    const result = await submitRating(
      req.id,
      validated.data.score,
      validated.data.comment,
      validated.data.issues as RatingIssue[]
    );

    revalidatePath(`/track/${publicToken}`);
    revalidatePath(`/rate/${publicToken}`);
    revalidatePath('/admin/ratings');
    return result;
  } catch (err: any) {
    return { success: false, error: err.message };
  }
}
