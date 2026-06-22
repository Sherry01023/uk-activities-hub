import { NextRequest, NextResponse } from 'next/server';
import { getAllActivities, createActivity, generateId } from '@/lib/activities';
import { isAuthenticated } from '@/lib/auth';
import { Activity } from '@/types';

export async function GET() {
  const activities = await getAllActivities();
  return NextResponse.json(activities);
}

export async function POST(request: NextRequest) {
  const authed = await isAuthenticated();
  if (!authed) {
    return NextResponse.json({ error: '未授权' }, { status: 401 });
  }

  const body = await request.json();

  const activity: Activity = {
    id: generateId(),
    title: body.title,
    category: body.category,
    description: body.description,
    link: body.link,
    image: body.image,
    startDate: body.startDate,
    endDate: body.endDate || undefined,
    location: body.location || '',
    featured: body.featured || false,
    createdAt: new Date().toISOString(),
  };

  if (!activity.title || !activity.category || !activity.link || !activity.startDate || !activity.image) {
    return NextResponse.json({ error: '缺少必填字段' }, { status: 400 });
  }

  const created = await createActivity(activity);
  return NextResponse.json(created, { status: 201 });
}
