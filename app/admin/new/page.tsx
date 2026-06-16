import AdminGuard from '@/components/AdminGuard';
import ActivityForm from '@/components/ActivityForm';
import Link from 'next/link';

export default function NewActivityPage() {
  return (
    <AdminGuard>
      <div className="min-h-screen bg-[#f5f5f5] px-4 py-4">
        <div className="flex items-center mb-4">
          <Link href="/admin" className="text-sm text-gray-600 mr-3">← 返回</Link>
          <h1 className="text-lg font-bold">发布活动</h1>
        </div>
        <div className="bg-white rounded-2xl p-4 shadow-sm">
          <ActivityForm mode="create" />
        </div>
      </div>
    </AdminGuard>
  );
}
