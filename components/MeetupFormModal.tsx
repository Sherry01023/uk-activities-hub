'use client';

import { useState } from 'react';

interface Props {
  activityId: string;
  onClose: () => void;
  onSuccess: () => void;
}

export default function MeetupFormModal({ activityId, onClose, onSuccess }: Props) {
  const [form, setForm] = useState({
    organizerNickname: '',
    organizerWechat: '',
    maxParticipants: 4,
    note: '',
  });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const res = await fetch('/api/meetups', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...form, activityId }),
    });
    setLoading(false);
    if (res.ok) onSuccess();
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-end justify-center z-50" onClick={onClose}>
      <div className="bg-white rounded-t-2xl w-full max-w-[480px] p-6" onClick={(e) => e.stopPropagation()}>
        <h3 className="text-lg font-bold mb-4">发起约伴</h3>
        <form onSubmit={handleSubmit} className="space-y-3">
          <input type="text" placeholder="你的昵称" required value={form.organizerNickname}
            onChange={(e) => setForm({ ...form, organizerNickname: e.target.value })}
            className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm" />
          <input type="text" placeholder="你的微信号" required value={form.organizerWechat}
            onChange={(e) => setForm({ ...form, organizerWechat: e.target.value })}
            className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm" />
          <div>
            <label className="text-sm text-gray-600 mb-1 block">人数上限</label>
            <div className="flex gap-2">
              {[2, 3, 4, 5, 6, 8, 10].map((n) => (
                <button key={n} type="button" onClick={() => setForm({ ...form, maxParticipants: n })}
                  className={`px-3 py-1.5 rounded-full text-sm ${form.maxParticipants === n ? 'bg-primary text-white' : 'bg-gray-100 text-gray-600'}`}>
                  {n}
                </button>
              ))}
            </div>
          </div>
          <textarea placeholder="备注说明（如集合时间地点）" value={form.note}
            onChange={(e) => setForm({ ...form, note: e.target.value })} rows={3}
            className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm resize-none" />
          <button type="submit" disabled={loading}
            className="w-full py-3 bg-primary text-white rounded-xl text-sm font-bold">
            {loading ? '发布中...' : '发布约伴'}
          </button>
        </form>
      </div>
    </div>
  );
}
