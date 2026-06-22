'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Activity, CATEGORIES } from '@/types';
import { isExpired } from '@/lib/activities';
import AdminGuard from '@/components/AdminGuard';

function AdminContent() {
  const [activities, setActivities] = useState<Activity[]>([]);

  useEffect(() => {
    fetch('/api/activities')
      .then((res) => res.json())
      .then(setActivities);
  }, []);

  const handleDelete = async (id: string) => {
    if (!confirm('确定删除这条活动吗？')) return;
    const res = await fetch(`/api/activities/${id}`, { method: 'DELETE' });
    if (res.ok) setActivities(activities.filter((a) => a.id !== id));
  };

  return (
    <div className="min-h-screen bg-[#f5f5f5] px-4 py-4">
      <div className="flex items-center justify-between mb-4">
        <h1 className="text-lg font-bold">📋 活动管理</h1>
        <Link href="/admin/new" className="bg-primary text-white px-4 py-2 rounded-full text-sm font-medium">
          + 添加活动
        </Link>
      </div>
      <div className="space-y-3">
        {activities.map((a) => {
          const expired = isExpired(a);
          const cat = CATEGORIES[a.category];
          return (
            <div key={a.id} className={`bg-white rounded-xl p-4 shadow-sm ${expired ? 'opacity-50' : ''}`}>
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <span className="text-xs">{cat.icon} {cat.label}{expired && ' · 已结束'}</span>
                  <h3 className="text-sm font-medium mt-1">{a.title}</h3>
                  <p className="text-xs text-gray-500 mt-1">{a.startDate}{a.endDate ? ` ~ ${a.endDate}` : ''} {a.location && `| ${a.location}`}</p>
                </div>
                <div className="flex gap-2 ml-3">
                  <Link href={`/admin/edit/${a.id}`} className="text-blue-500 text-sm">✏️</Link>
                  <button onClick={() => handleDelete(a.id)} className="text-red-500 text-sm">🗑️</button>
                </div>
              </div>
            </div>
          );
        })}
        {activities.length === 0 && <div className="text-center text-gray-400 py-20">暂无活动，点击右上角添加</div>}
      </div>
    </div>
  );
}

export default function AdminPage() {
  return <AdminGuard><AdminContent /></AdminGuard>;
}
