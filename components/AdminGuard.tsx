'use client';

import { useState, useEffect, ReactNode } from 'react';

interface Props {
  children: ReactNode;
}

export default function AdminGuard({ children }: Props) {
  const [authenticated, setAuthenticated] = useState<boolean | null>(null);
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetch('/api/auth')
      .then((res) => res.json())
      .then((data) => setAuthenticated(data.authenticated))
      .catch(() => setAuthenticated(false));
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    const res = await fetch('/api/auth', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ password }),
    });
    setLoading(false);
    if (res.ok) setAuthenticated(true);
    else setError('密码错误');
  };

  if (authenticated === null) {
    return <div className="flex items-center justify-center min-h-screen">加载中...</div>;
  }

  if (!authenticated) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-[#f5f5f5] px-4">
        <form onSubmit={handleLogin} className="bg-white rounded-2xl p-6 w-full max-w-sm shadow-sm">
          <h1 className="text-lg font-bold text-center mb-6">🔑 后台管理</h1>
          <input type="password" placeholder="请输入管理密码" value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm mb-3" />
          {error && <p className="text-red-500 text-sm mb-3">{error}</p>}
          <button type="submit" disabled={loading}
            className="w-full py-3 bg-primary text-white rounded-xl text-sm font-bold">
            {loading ? '验证中...' : '登录'}
          </button>
        </form>
      </div>
    );
  }

  return <>{children}</>;
}
