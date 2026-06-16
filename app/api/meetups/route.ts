import { NextRequest, NextResponse } from 'next/server';
import { getMeetupsByActivityId, createMeetup, generateMeetupId } from '@/lib/meetups';
import { Meetup } from '@/types';

export async function GET(request: NextRequest) {
  const activityId = request.nextUrl.searchParams.get('activityId');
  if (!activityId) {
    return NextResponse.json({ error: '缺少 activityId 参数' }, { status: 400 });
  }
  const meetups = await getMeetupsByActivityId(activityId);
  return NextResponse.json(meetups);
}

export async function POST(request: NextRequest) {
  const body = await request.json();

  if (!body.activityId || !body.organizerNickname || !body.organizerWechat || !body.maxParticipants) {
    return NextResponse.json({ error: '缺少必填字段' }, { status: 400 });
  }

  const meetup: Meetup = {
    id: generateMeetupId(),
    activityId: body.activityId,
    organizerNickname: body.organizerNickname,
    organizerWechat: body.organizerWechat,
    maxParticipants: body.maxParticipants,
    participants: [],
    note: body.note || '',
    createdAt: new Date().toISOString(),
  };

  const created = await createMeetup(meetup);
  return NextResponse.json(created, { status: 201 });
}
