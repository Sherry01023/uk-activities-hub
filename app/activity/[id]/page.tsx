import { notFound } from 'next/navigation';
import { getActivityById, isExpired } from '@/lib/activities';
import { CATEGORIES } from '@/types';
import ShareButton from '@/components/ShareButton';
import MeetupList from '@/components/MeetupList';
import Link from 'next/link';

export const dynamic = 'force-dynamic';

interface Props {
  params: { id: string };
}

export async function generateMetadata({ params }: Props) {
  const activity = await getActivityById(params.id);
  if (!activity) return {};
  return {
    title: `${activity.title} | UK活动合集`,
    description: activity.description,
    openGraph: {
      title: activity.title,
      description: activity.description,
      images: [activity.image],
      type: 'article',
    },
  };
}

export default async function ActivityDetailPage({ params }: Props) {
  const activity = await getActivityById(params.id);
  if (!activity) notFound();

  const expired = isExpired(activity);
  const cat = CATEGORIES[activity.category];
  const shareUrl = `https://${process.env.VERCEL_URL || 'localhost:3000'}/activity/${activity.id}`;

  return (
    <main className="min-h-screen bg-[#f5f5f5]">
      <div className="bg-white px-4 py-3 flex items-center">
        <Link href="/" className="text-sm text-gray-600">← 返回</Link>
      </div>

      <div className="relative aspect-[16/10] bg-gray-100">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={activity.image} alt={activity.title} className="w-full h-full object-cover" />
        {expired && (
          <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
            <span className="bg-gray-500 text-white px-4 py-2 rounded-full text-sm">⏰ 该活动已结束</span>
          </div>
        )}
      </div>

      <div className="bg-white px-4 py-4">
        <span className="text-xs bg-gray-100 px-2 py-1 rounded-full">{cat.icon} {cat.label}</span>
        <h1 className="text-lg font-bold mt-2">{activity.title}</h1>
        <div className="flex flex-wrap gap-3 mt-2 text-sm text-gray-500">
          {activity.location && <span>📍 {activity.location}</span>}
          <span>📅 {activity.startDate}{activity.endDate ? ` ~ ${activity.endDate}` : ''}</span>
        </div>
        <p className="text-sm text-gray-700 mt-3 leading-relaxed whitespace-pre-line">{activity.description}</p>
      </div>

      <div className="px-4 py-4 space-y-3">
        {!expired && (
          <a href={activity.link} target="_blank" rel="noopener noreferrer"
            className="block w-full py-3 bg-primary text-white rounded-xl text-sm font-bold text-center">
            🔗 查看活动详情
          </a>
        )}
        <ShareButton title={activity.title} url={shareUrl} />
      </div>

      <div className="bg-white mt-2">
        <MeetupList activityId={activity.id} />
      </div>
      <div className="h-8" />
    </main>
  );
}
