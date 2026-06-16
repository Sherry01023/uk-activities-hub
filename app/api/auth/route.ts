import { NextRequest, NextResponse } from 'next/server';
import { verifyPassword, setSession, isAuthenticated, clearSession } from '@/lib/auth';

export async function POST(request: NextRequest) {
  const { password } = await request.json();
  if (!verifyPassword(password)) {
    return NextResponse.json({ error: '密码错误' }, { status: 401 });
  }
  await setSession();
  return NextResponse.json({ success: true });
}

export async function GET() {
  const authed = await isAuthenticated();
  return NextResponse.json({ authenticated: authed });
}

export async function DELETE() {
  await clearSession();
  return NextResponse.json({ success: true });
}
