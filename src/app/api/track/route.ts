// src/app/api/track/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { getRequestByPublicToken, getMechanics, getRequestEvents, getSettings } from '@/lib/store';

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const token = searchParams.get('token');

  if (!token) {
    return NextResponse.json({ error: 'رمز التتبع مفقود' }, { status: 400 });
  }

  const request = await getRequestByPublicToken(token);
  if (!request) {
    return NextResponse.json({ error: 'الطلب غير موجود' }, { status: 404 });
  }

  let mechanic = null;
  if (request.mechanic_id) {
    const mechs = await getMechanics();
    mechanic = mechs.find((m) => m.id === request.mechanic_id) || null;
  }

  const events = await getRequestEvents(request.id);
  const settings = await getSettings();

  return NextResponse.json({
    request,
    mechanic,
    events,
    support_phone: settings.support_phone,
  });
}
