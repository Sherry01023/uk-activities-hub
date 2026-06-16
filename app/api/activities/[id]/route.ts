import { NextRequest, NextResponse } from 'next/server';
import { getActivityById, updateActivity, deleteActivity } from '@/lib/activities';
import { isAuthenticated } from '@/lib/auth';

export async function GET(_request: NextRequest, { params }: { params: { id: string } }) {
  const activity = await getActivityById(params.id);
  if (!activity) {
    return NextResponse.json({ error: '活动不存在' }, { status: 404 });
  }
  return NextResponse.json(activity);
}

export async function PUT(request: NextRequest, { params }: { params: { id: string } }) {
  const authed = await isAuthenticated();
  if (!authed) {
    return NextResponse.json({ error: '未授权' }, { status: 401 });
  }

  const body = await request.json();
  const updated = await updateActivity(params.id, body);
  if (!updated) {
    return NextResponse.json({ error: '活动不存在' }, { status: 404 });
  }
  return NextResponse.json(updated);
}

export async function DELETE(_request: NextRequest, { params }: { params: { id: string } }) {
  const authed = await isAuthenticated();
  if (!authed) {
    return NextResponse.json({ error: '未授权' }, { status: 401 });
  }

  const deleted = await deleteActivity(params.id);
  if (!deleted) {
    return NextResponse.json({ error: '活动不存在' }, { status: 404 });
  }
  return NextResponse.json({ success: true });
}
