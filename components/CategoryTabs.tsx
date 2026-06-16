'use client';

import { Category, CATEGORIES } from '@/types';

interface Props {
  selected: Category | 'all';
  onChange: (category: Category | 'all') => void;
}

export default function CategoryTabs({ selected, onChange }: Props) {
  const tabs: Array<{ key: Category | 'all'; label: string }> = [
    { key: 'all', label: '全部' },
    ...Object.entries(CATEGORIES).map(([key, val]) => ({
      key: key as Category,
      label: `${val.icon} ${val.label}`,
    })),
  ];

  return (
    <div className="flex gap-2 overflow-x-auto pb-2 px-4 no-scrollbar">
      {tabs.map((tab) => (
        <button
          key={tab.key}
          onClick={() => onChange(tab.key)}
          className={`flex-shrink-0 px-3 py-1.5 rounded-full text-sm transition-colors ${
            selected === tab.key
              ? 'bg-primary text-white'
              : 'bg-white text-gray-600 border border-gray-200'
          }`}
        >
          {tab.label}
        </button>
      ))}
    </div>
  );
}
