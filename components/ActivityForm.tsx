'use client';

import { useState, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { Activity, Category, CATEGORIES } from '@/types';

interface Props {
  mode: 'create' | 'edit';
  initial?: Activity;
}

export default function ActivityForm({ mode, initial }: Props) {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [form, setForm] = useState({
    title: initial?.title || '',
    category: (initial?.category || 'free') as Category,
    description: initial?.description || '',
    link: initial?.link || '',
    image: initial?.image || '',
    startDate: initial?.startDate || '',
    endDate: initial?.endDate || '',
    location: initial?.location || '',
    featured: initial?.featured || false,
  });

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Preview immediately
    const previewUrl = URL.createObjectURL(file);
    setForm({ ...form, image: previewUrl });

    // Upload to server
    setUploading(true);
    const formData = new FormData();
    formData.append('file', file);

    try {
      const res = await fetch('/api/upload', { method: 'POST', body: formData });
      if (res.ok) {
        const { url } = await res.json();
        setForm((prev) => ({ ...prev, image: url }));
      } else {
        alert('图片上传失败，请重试');
        setForm({ ...form, image: '' });
      }
    } catch {
      alert('图片上传失败，请检查网络');
      setForm({ ...form, image: '' });
    }
    setUploading(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.image) {
      alert('请上传封面图片');
      return;
    }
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
      {/* Image Upload */}
      <div>
        <label className="text-sm text-gray-600 mb-1 block">封面图片 *</label>
        <input
          ref={fileInputRef}
          type="file"
          accept="image/jpeg,image/png,image/gif,image/webp"
          onChange={handleImageUpload}
          className="hidden"
        />
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          disabled={uploading}
          className="w-full aspect-[16/10] border-2 border-dashed border-gray-300 rounded-xl flex flex-col items-center justify-center gap-2 hover:border-primary transition-colors"
        >
          {uploading ? (
            <span className="text-sm text-gray-500">上传中...</span>
          ) : form.image ? (
            <div className="w-full h-full relative">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={form.image} alt="预览" className="w-full h-full object-cover rounded-xl" />
              <span className="absolute bottom-2 right-2 bg-black/60 text-white text-xs px-2 py-1 rounded-full">
                点击更换
              </span>
            </div>
          ) : (
            <>
              <span className="text-3xl text-gray-400">📷</span>
              <span className="text-sm text-gray-500">点击上传封面图片</span>
              <span className="text-xs text-gray-400">支持 JPG、PNG、GIF、WebP，最大 5MB</span>
            </>
          )}
        </button>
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
        <div className="flex gap-2 items-center">
          <input type="date" required value={form.startDate}
            onChange={(e) => setForm({ ...form, startDate: e.target.value })}
            className="flex-1 px-4 py-3 border border-gray-200 rounded-xl text-sm" />
          <span className="text-gray-400">~</span>
          <input type="date" value={form.endDate}
            onChange={(e) => setForm({ ...form, endDate: e.target.value })}
            placeholder="选填，不填则为单日活动"
            className="flex-1 px-4 py-3 border border-gray-200 rounded-xl text-sm" />
        </div>
        <p className="text-xs text-gray-400 mt-1">结束时间选填，不填则为单日活动</p>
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
      <button type="submit" disabled={loading || uploading}
        className="w-full py-3 bg-primary text-white rounded-xl text-sm font-bold disabled:opacity-50">
        {loading ? '保存中...' : uploading ? '图片上传中...' : mode === 'create' ? '发布活动' : '保存修改'}
      </button>
    </form>
  );
}
