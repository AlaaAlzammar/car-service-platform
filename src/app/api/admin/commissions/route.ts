// src/app/api/admin/commissions/route.ts
import { NextResponse } from 'next/server';
import { getAllRequests, getMechanics } from '@/lib/store';

export const dynamic = 'force-dynamic';

export async function GET() {
  const requests = await getAllRequests();
  const mechanics = await getMechanics();

  return NextResponse.json({
    requests,
    mechanics,
  });
}
