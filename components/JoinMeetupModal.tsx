'use client';

import { useState } from 'react';

interface Props {
  meetupId: string;
  onClose: () => void;
  onSuccess: () => void;
}

export default function JoinMeetupModal({ meetupId, onClose, onSuccess }: Props) {
  const [form, setForm] = useState({ nickname: '', wechat: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    const res = await fetch(`/api/meetups/${meetupId}/join`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form),
    });
    setLoading(false);
    if (res.ok) onSuccess();
    else { const data = await res.json(); setError(data.error || '报名失败'); }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-end justify-center z-50" onClick={onClose}>
      <div className="bg-white rounded-t-2xl w-full max-w-[480px] p-6" onClick={(e) => e.stopPropagation()}>
        <h3 className="text-lg font-bold mb-4">报名参加</h3>
        <form onSubmit={handleSubmit} className="space-y-3">
          <input type="text" placeholder="你的昵称" required value={form.nickname}
            onChange={(e) => setForm({ ...form, nickname: e.target.value })}
            className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm" />
          <input type="text" placeholder="你的微信号" required value={form.wechat}
            onChange={(e) => setForm({ ...form, wechat: e.target.value })}
            className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm" />
          {error && <p className="text-red-500 text-sm">{error}</p>}
          <p className="text-xs text-gray-500">⚠️ 报名后你的微信号将对发起人和其他参与者可见</p>
          <button type="submit" disabled={loading}
            className="w-full py-3 bg-primary text-white rounded-xl text-sm font-bold">
            {loading ? '报名中...' : '确认报名'}
          </button>
        </form>
      </div>
    </div>
  );
}
