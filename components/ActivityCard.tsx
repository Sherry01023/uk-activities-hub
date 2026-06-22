import Link from 'next/link';
import { Activity, CATEGORIES } from '@/types';
import { isExpired } from '@/lib/activities';

interface Props {
  activity: Activity;
}

export default function ActivityCard({ activity }: Props) {
  const expired = isExpired(activity);
  const cat = CATEGORIES[activity.category];

  return (
    <Link href={`/activity/${activity.id}`}>
      <div className={`rounded-xl overflow-hidden bg-white shadow-sm mb-3 ${expired ? 'opacity-50' : ''}`}>
        <div className="relative aspect-[16/10] bg-gray-100">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={activity.image} alt={activity.title} className="w-full h-full object-cover" />
          <span className="absolute top-2 left-2 bg-black/60 text-white text-xs px-2 py-1 rounded-full">
            {cat.icon} {cat.label}
          </span>
          {expired && (
            <span className="absolute top-2 right-2 bg-gray-500 text-white text-xs px-2 py-1 rounded-full">
              已结束
            </span>
          )}
          {activity.featured && !expired && (
            <span className="absolute top-2 right-2 bg-primary text-white text-xs px-2 py-1 rounded-full">
              🔥 置顶
            </span>
          )}
        </div>
        <div className="p-2.5">
          <h3 className="text-sm font-medium leading-snug line-clamp-2 text-gray-900">
            {activity.title}
          </h3>
          <div className="flex items-center gap-2 mt-1.5 text-xs text-gray-500">
            {activity.location && <span className="flex items-center gap-0.5">📍 {activity.location}</span>}
            <span>⏰ {activity.startDate.slice(5)}{activity.endDate ? ` ~ ${activity.endDate.slice(5)}` : ''}</span>
          </div>
        </div>
      </div>
    </Link>
  );
}
