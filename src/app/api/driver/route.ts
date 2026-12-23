// src/app/api/driver/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { getRequestByDriverToken } from '@/lib/store';

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const token = searchParams.get('token');

  if (!token) {
    return NextResponse.json({ error: 'الرابط السحري مفقود' }, { status: 400 });
  }

  const request = await getRequestByDriverToken(token);
  if (!request) {
    return NextResponse.json({ error: 'المهمة غير موجودة' }, { status: 404 });
  }

  return NextResponse.json({ request });
}
