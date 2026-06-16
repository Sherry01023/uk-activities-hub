'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Activity, Category, CATEGORIES } from '@/types';

interface Props {
  mode: 'create' | 'edit';
  initial?: Activity;
}

export default function ActivityForm({ mode, initial }: Props) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    title: initial?.title || '',
    category: (initial?.category || 'free') as Category,
    description: initial?.description || '',
    link: initial?.link || '',
    image: initial?.image || '',
    date: initial?.date || '',
    location: initial?.location || '',
    featured: initial?.featured || false,
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const url = mode === 'create' ? '/api/activities' : `/api/activities/${initial?.id}`;
    const method = mode === 'create' ? 'POST' : 'PUT';
    const res = await fetch(url, { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form) });
    setLoading(false);
    if (res.ok) router.push('/admin');
    else alert('保存失败，请检查必填字段');
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="text-sm text-gray-600 mb-1 block">封面图片链接 *</label>
        <input type="url" placeholder="https://example.com/image.jpg" required value={form.image}
          onChange={(e) => setForm({ ...form, image: e.target.value })}
          className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm" />
        {form.image && (
          <div className="mt-2 aspect-[16/10] rounded-xl overflow-hidden bg-gray-100">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={form.image} alt="预览" className="w-full h-full object-cover" />
          </div>
        )}
      </div>
      <input type="text" placeholder="输入活动标题..." required value={form.title}
        onChange={(e) => setForm({ ...form, title: e.target.value })}
        className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm font-medium" />
      <textarea placeholder="写下活动详情..." required rows={4} value={form.description}
        onChange={(e) => setForm({ ...form, description: e.target.value })}
        className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm resize-none" />
      <div>
        <label className="text-sm text-gray-600 mb-1 block">🔗 活动链接 *</label>
        <input type="url" placeholder="https://..." required value={form.link}
          onChange={(e) => setForm({ ...form, link: e.target.value })}
          className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm" />
      </div>
      <div>
        <label className="text-sm text-gray-600 mb-1 block">📅 活动时间 *</label>
        <input type="date" required value={form.date}
          onChange={(e) => setForm({ ...form, date: e.target.value })}
          className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm" />
      </div>
      <div>
        <label className="text-sm text-gray-600 mb-1 block">📍 地点</label>
        <input type="text" placeholder="选填" value={form.location}
          onChange={(e) => setForm({ ...form, location: e.target.value })}
          className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm" />
      </div>
      <div>
        <label className="text-sm text-gray-600 mb-1 block">🏷️ 分类</label>
        <div className="flex gap-2 flex-wrap">
          {(Object.entries(CATEGORIES) as [Category, { label: string; icon: string }][]).map(([key, val]) => (
            <button key={key} type="button" onClick={() => setForm({ ...form, category: key })}
              className={`px-3 py-1.5 rounded-full text-sm ${form.category === key ? 'bg-primary text-white' : 'bg-gray-100 text-gray-600'}`}>
              {val.icon} {val.label}
            </button>
          ))}
        </div>
      </div>
      <div className="flex items-center gap-3">
        <label className="text-sm text-gray-600">📌 置顶</label>
        <button type="button" onClick={() => setForm({ ...form, featured: !form.featured })}
          className={`w-12 h-6 rounded-full transition-colors ${form.featured ? 'bg-primary' : 'bg-gray-300'}`}>
          <div className={`w-5 h-5 bg-white rounded-full shadow transition-transform ${form.featured ? 'translate-x-6' : 'translate-x-0.5'}`} />
        </button>
      </div>
      <button type="submit" disabled={loading}
        className="w-full py-3 bg-primary text-white rounded-xl text-sm font-bold">
        {loading ? '保存中...' : mode === 'create' ? '发布活动' : '保存修改'}
      </button>
    </form>
  );
}
