'use client';

import { useState, useMemo } from 'react';
import { Activity, Category } from '@/types';
import { isExpired } from '@/lib/activities';
import ActivityCard from './ActivityCard';
import CategoryTabs from './CategoryTabs';

interface Props {
  activities: Activity[];
}

export default function ActivityGrid({ activities }: Props) {
  const [category, setCategory] = useState<Category | 'all'>('all');

  const filtered = useMemo(() => {
    let list = category === 'all'
      ? activities
      : activities.filter((a) => a.category === category);

    return [...list].sort((a, b) => {
      const aExpired = isExpired(a);
      const bExpired = isExpired(b);
      if (aExpired !== bExpired) return aExpired ? 1 : -1;
      if (a.featured !== b.featured) return a.featured ? -1 : 1;
      return new Date(b.startDate).getTime() - new Date(a.startDate).getTime();
    });
  }, [activities, category]);

  const leftCol = filtered.filter((_, i) => i % 2 === 0);
  const rightCol = filtered.filter((_, i) => i % 2 === 1);

  return (
    <div>
      <CategoryTabs selected={category} onChange={setCategory} />
      {filtered.length === 0 ? (
        <div className="text-center text-gray-400 py-20">暂无活动</div>
      ) : (
        <div className="flex gap-3 px-4 mt-3">
          <div className="flex-1 flex flex-col">
            {leftCol.map((a) => <ActivityCard key={a.id} activity={a} />)}
          </div>
          <div className="flex-1 flex flex-col">
            {rightCol.map((a) => <ActivityCard key={a.id} activity={a} />)}
          </div>
        </div>
      )}
    </div>
  );
}
