// src/app/api/admin/requests/[id]/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { getRequestById, getRequestEvents, getMechanics, getTowCompanies } from '@/lib/store';

export async function GET(req: NextRequest, { params }: { params: { id: string } }) {
  const request = await getRequestById(params.id);
  if (!request) {
    return NextResponse.json({ error: 'الطلب غير موجود' }, { status: 404 });
  }

  const events = await getRequestEvents(params.id);
  const mechanics = await getMechanics();
  const towCompanies = await getTowCompanies();

  return NextResponse.json({
    request,
    events,
    mechanics,
    towCompanies,
  });
}
