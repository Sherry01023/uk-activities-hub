import { NextRequest, NextResponse } from 'next/server';
import { joinMeetup } from '@/lib/meetups';

export async function POST(request: NextRequest, { params }: { params: { id: string } }) {
  const body = await request.json();

  if (!body.nickname || !body.wechat) {
    return NextResponse.json({ error: '缺少昵称或微信号' }, { status: 400 });
  }

  const result = await joinMeetup(params.id, {
    nickname: body.nickname,
    wechat: body.wechat,
    joinedAt: new Date().toISOString(),
  });

  if (!result) {
    return NextResponse.json({ error: '约伴不存在或已满员' }, { status: 400 });
  }

  return NextResponse.json(result);
}
