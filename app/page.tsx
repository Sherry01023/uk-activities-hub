import { getAllActivities } from '@/lib/activities';
import ActivityGrid from '@/components/ActivityGrid';

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  const activities = await getAllActivities();

  return (
    <main className="min-h-screen bg-[#f5f5f5]">
      <div className="bg-white px-4 pt-6 pb-4">
        <h1 className="text-lg font-bold text-gray-900">🇬🇧 英国活动合集</h1>
        <p className="text-sm text-gray-500 mt-1">Jocelyn&apos;s UK Life</p>
      </div>
      <div className="py-3">
        <ActivityGrid activities={activities} />
      </div>
    </main>
  );
}
