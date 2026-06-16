# UK Activities Hub Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a mobile-first H5 web app for a Xiaohongshu blogger to share UK activities with external links, including a meetup/group feature.

**Architecture:** Next.js 14 App Router with Vercel KV (Upstash Redis) for data storage. User-facing pages show activities in a Xiaohongshu-style waterfall grid. Admin pages (password-protected) allow CRUD operations on activities. Each activity detail page has a meetup section where visitors can create/join meetups.

**Tech Stack:** Next.js 14, Tailwind CSS, Vercel KV (@vercel/kv), TypeScript

---

## File Structure

```
uk-activities-hub/
├── app/
│   ├── layout.tsx                    # Root layout with global styles, font, metadata
│   ├── page.tsx                      # Home page — activity waterfall grid
│   ├── globals.css                   # Tailwind directives + custom styles
│   ├── activity/[id]/
│   │   └── page.tsx                  # Activity detail page with meetups section
│   ├── admin/
│   │   ├── page.tsx                  # Admin login + activity list
│   │   ├── new/
│   │   │   └── page.tsx              # Create new activity
│   │   └── edit/[id]/
│   │       └── page.tsx              # Edit existing activity
│   └── api/
│       ├── activities/
│       │   ├── route.ts              # GET list / POST create
│       │   └── [id]/
│       │       └── route.ts          # GET one / PUT update / DELETE
│       ├── meetups/
│       │   ├── route.ts              # GET list by activityId / POST create
│       │   └── [id]/
│       │       └── join/
│       │           └── route.ts      # POST join meetup
│       └── auth/
│           └── route.ts              # POST login / GET check session
├── components/
│   ├── ActivityCard.tsx              # Single activity card (waterfall item)
│   ├── ActivityGrid.tsx              # Two-column waterfall grid of cards
│   ├── CategoryTabs.tsx              # Category filter tabs
│   ├── ActivityForm.tsx              # Reusable create/edit form
│   ├── MeetupCard.tsx                # Single meetup card
│   ├── MeetupList.tsx                # Meetup section in activity detail
│   ├── MeetupFormModal.tsx           # Create meetup modal
│   ├── JoinMeetupModal.tsx           # Join meetup modal
│   ├── ShareButton.tsx               # Copy link + share button
│   └── AdminGuard.tsx                # Client-side auth check wrapper
├── lib/
│   ├── kv.ts                         # Vercel KV client singleton
│   ├── activities.ts                 # Activity CRUD helpers (read/write KV)
│   ├── meetups.ts                    # Meetup CRUD helpers (read/write KV)
│   └── auth.ts                       # Password verification + session helpers
├── types/
│   └── index.ts                      # TypeScript type definitions
├── .env.local                        # KV_REST_API_URL, KV_REST_API_TOKEN, ADMIN_PASSWORD
├── next.config.js
├── tailwind.config.js
├── tsconfig.json
└── package.json
```

---

## Task 1: Project Scaffold & Dependencies

**Files:**
- Create: `uk-activities-hub/package.json`
- Create: `uk-activities-hub/next.config.js`
- Create: `uk-activities-hub/tailwind.config.js`
- Create: `uk-activities-hub/tsconfig.json`
- Create: `uk-activities-hub/app/layout.tsx`
- Create: `uk-activities-hub/app/globals.css`
- Create: `uk-activities-hub/types/index.ts`
- Create: `uk-activities-hub/.env.local`

- [ ] **Step 1: Initialize Next.js project**

```bash
cd ~/uk-activities-hub
npx create-next-app@14 . --typescript --tailwind --app --src-dir=false --import-alias="@/*" --use-npm
```

- [ ] **Step 2: Install Vercel KV dependency**

```bash
cd ~/uk-activities-hub
npm install @vercel/kv
```

- [ ] **Step 3: Create type definitions**

Create `types/index.ts`:

```typescript
export type Category = 'free' | 'event' | 'food' | 'online';

export interface Activity {
  id: string;
  title: string;
  category: Category;
  description: string;
  link: string;
  image: string;       // external image URL
  date: string;        // YYYY-MM-DD
  location?: string;
  featured: boolean;
  createdAt: string;   // ISO 8601
}

export interface Participant {
  nickname: string;
  wechat: string;
  joinedAt: string;
}

export interface Meetup {
  id: string;
  activityId: string;
  organizerNickname: string;
  organizerWechat: string;
  maxParticipants: number;
  participants: Participant[];
  note: string;
  createdAt: string;
}

export const CATEGORIES: Record<Category, { label: string; icon: string }> = {
  free: { label: '免费/薅羊毛', icon: '🎁' },
  event: { label: '线下活动/展览', icon: '🎪' },
  food: { label: '美食推荐', icon: '🍜' },
  online: { label: '线上福利', icon: '🌐' },
};
```

- [ ] **Step 4: Create .env.local placeholder**

Create `.env.local`:

```
# Vercel KV credentials — auto-filled when you link Vercel project
KV_REST_API_URL=
KV_REST_API_TOKEN=

# Admin password for /admin pages
ADMIN_PASSWORD=change-me-to-a-real-password
```

- [ ] **Step 5: Configure Tailwind for mobile-first**

Update `tailwind.config.js` to ensure mobile-first breakpoints and custom colors:

```javascript
/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './app/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        primary: '#ff2442',    // Xiaohongshu red
        expired: '#9ca3af',    // Gray for expired items
      },
    },
  },
  plugins: [],
};
```

- [ ] **Step 6: Update global styles**

Replace `app/globals.css`:

```css
@tailwind base;
@tailwind components;
@tailwind utilities;

body {
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
  background-color: #f5f5f5;
  max-width: 480px;
  margin: 0 auto;
  min-height: 100vh;
}
```

- [ ] **Step 7: Update root layout**

Replace `app/layout.tsx`:

```tsx
import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'UK活动合集 | Jocelyn\'s UK Life',
  description: '英国留学生和工作党的活动合集 — 免费薅羊毛、线下展览、美食推荐、线上福利',
  openGraph: {
    title: 'UK活动合集 | Jocelyn\'s UK Life',
    description: '英国留学生和工作党的活动合集',
    type: 'website',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="zh-CN">
      <body>{children}</body>
    </html>
  );
}
```

- [ ] **Step 8: Verify project builds**

```bash
cd ~/uk-activities-hub
npm run build
```

Expected: Build succeeds with no errors.

- [ ] **Step 9: Commit**

```bash
cd ~/uk-activities-hub
git init
git add -A
git commit -m "feat: scaffold Next.js project with Vercel KV and Tailwind"
```

---

## Task 2: KV Client & Activity Data Layer

**Files:**
- Create: `lib/kv.ts`
- Create: `lib/activities.ts`

- [ ] **Step 1: Create KV client singleton**

Create `lib/kv.ts`:

```typescript
import { kv } from '@vercel/kv';

export default kv;
```

- [ ] **Step 2: Create activity CRUD helpers**

Create `lib/activities.ts`:

```typescript
import kv from './kv';
import { Activity } from '@/types';

const ACTIVITIES_KEY = 'activities';

export async function getAllActivities(): Promise<Activity[]> {
  const activities = await kv.get<Activity[]>(ACTIVITIES_KEY);
  return activities || [];
}

export async function getActivityById(id: string): Promise<Activity | null> {
  const activities = await getAllActivities();
  return activities.find((a) => a.id === id) || null;
}

export async function createActivity(activity: Activity): Promise<Activity> {
  const activities = await getAllActivities();
  activities.unshift(activity); // newest first
  await kv.set(ACTIVITIES_KEY, activities);
  return activity;
}

export async function updateActivity(
  id: string,
  updates: Partial<Activity>
): Promise<Activity | null> {
  const activities = await getAllActivities();
  const index = activities.findIndex((a) => a.id === id);
  if (index === -1) return null;
  activities[index] = { ...activities[index], ...updates };
  await kv.set(ACTIVITIES_KEY, activities);
  return activities[index];
}

export async function deleteActivity(id: string): Promise<boolean> {
  const activities = await getAllActivities();
  const filtered = activities.filter((a) => a.id !== id);
  if (filtered.length === activities.length) return false;
  await kv.set(ACTIVITIES_KEY, filtered);
  return true;
}

export function generateId(): string {
  const now = new Date();
  const dateStr = now.toISOString().slice(0, 10).replace(/-/g, '');
  const rand = Math.random().toString(36).slice(2, 6);
  return `${dateStr}-${rand}`;
}

export function isExpired(activity: Activity): boolean {
  return new Date(activity.date) < new Date(new Date().toDateString());
}
```

- [ ] **Step 3: Commit**

```bash
cd ~/uk-activities-hub
git add lib/kv.ts lib/activities.ts
git commit -m "feat: add KV client and activity CRUD data layer"
```

---

## Task 3: Meetup Data Layer

**Files:**
- Create: `lib/meetups.ts`

- [ ] **Step 1: Create meetup CRUD helpers**

Create `lib/meetups.ts`:

```typescript
import kv from './kv';
import { Meetup, Participant } from '@/types';

const MEETUPS_KEY = 'meetups';

export async function getAllMeetups(): Promise<Meetup[]> {
  const meetups = await kv.get<Meetup[]>(MEETUPS_KEY);
  return meetups || [];
}

export async function getMeetupsByActivityId(
  activityId: string
): Promise<Meetup[]> {
  const meetups = await getAllMeetups();
  return meetups.filter((m) => m.activityId === activityId);
}

export async function getMeetupById(id: string): Promise<Meetup | null> {
  const meetups = await getAllMeetups();
  return meetups.find((m) => m.id === id) || null;
}

export async function createMeetup(meetup: Meetup): Promise<Meetup> {
  const meetups = await getAllMeetups();
  meetups.push(meetup);
  await kv.set(MEETUPS_KEY, meetups);
  return meetup;
}

export async function joinMeetup(
  meetupId: string,
  participant: Participant
): Promise<Meetup | null> {
  const meetups = await getAllMeetups();
  const index = meetups.findIndex((m) => m.id === meetupId);
  if (index === -1) return null;

  const meetup = meetups[index];
  if (meetup.participants.length >= meetup.maxParticipants) return null; // full

  meetup.participants.push(participant);
  await kv.set(MEETUPS_KEY, meetups);
  return meetup;
}

export function generateMeetupId(): string {
  const now = new Date();
  const dateStr = now.toISOString().slice(0, 10).replace(/-/g, '');
  const rand = Math.random().toString(36).slice(2, 6);
  return `meetup-${dateStr}-${rand}`;
}
```

- [ ] **Step 2: Commit**

```bash
cd ~/uk-activities-hub
git add lib/meetups.ts
git commit -m "feat: add meetup CRUD data layer"
```

---

## Task 4: Auth Helpers

**Files:**
- Create: `lib/auth.ts`
- Create: `app/api/auth/route.ts`

- [ ] **Step 1: Create auth helpers**

Create `lib/auth.ts`:

```typescript
import { cookies } from 'next/headers';

const SESSION_COOKIE = 'admin_session';
const SESSION_VALUE = 'authenticated';

export function verifyPassword(password: string): boolean {
  const correct = process.env.ADMIN_PASSWORD || '';
  return password === correct && correct !== '';
}

export async function setSession(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE, SESSION_VALUE, {
    httpOnly: true,
    secure: true,
    sameSite: 'strict',
    path: '/',
    maxAge: 60 * 60 * 24 * 7, // 7 days
  });
}

export async function isAuthenticated(): Promise<boolean> {
  const cookieStore = await cookies();
  return cookieStore.get(SESSION_COOKIE)?.value === SESSION_VALUE;
}

export async function clearSession(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete(SESSION_COOKIE);
}
```

- [ ] **Step 2: Create auth API route**

Create `app/api/auth/route.ts`:

```typescript
import { NextRequest, NextResponse } from 'next/server';
import { verifyPassword, setSession, isAuthenticated, clearSession } from '@/lib/auth';

export async function POST(request: NextRequest) {
  const { password } = await request.json();

  if (!verifyPassword(password)) {
    return NextResponse.json({ error: '密码错误' }, { status: 401 });
  }

  await setSession();
  return NextResponse.json({ success: true });
}

export async function GET() {
  const authed = await isAuthenticated();
  return NextResponse.json({ authenticated: authed });
}

export async function DELETE() {
  await clearSession();
  return NextResponse.json({ success: true });
}
```

- [ ] **Step 3: Commit**

```bash
cd ~/uk-activities-hub
git add lib/auth.ts app/api/auth/route.ts
git commit -m "feat: add password auth with cookie session"
```

---

## Task 5: Activities API Routes

**Files:**
- Create: `app/api/activities/route.ts`
- Create: `app/api/activities/[id]/route.ts`

- [ ] **Step 1: Create activities list/create API**

Create `app/api/activities/route.ts`:

```typescript
import { NextRequest, NextResponse } from 'next/server';
import {
  getAllActivities,
  createActivity,
  generateId,
} from '@/lib/activities';
import { isAuthenticated } from '@/lib/auth';
import { Activity } from '@/types';

export async function GET() {
  const activities = await getAllActivities();
  return NextResponse.json(activities);
}

export async function POST(request: NextRequest) {
  const authed = await isAuthenticated();
  if (!authed) {
    return NextResponse.json({ error: '未授权' }, { status: 401 });
  }

  const body = await request.json();

  const activity: Activity = {
    id: generateId(),
    title: body.title,
    category: body.category,
    description: body.description,
    link: body.link,
    image: body.image,
    date: body.date,
    location: body.location || '',
    featured: body.featured || false,
    createdAt: new Date().toISOString(),
  };

  // Validate required fields
  if (!activity.title || !activity.category || !activity.link || !activity.date || !activity.image) {
    return NextResponse.json({ error: '缺少必填字段' }, { status: 400 });
  }

  const created = await createActivity(activity);
  return NextResponse.json(created, { status: 201 });
}
```

- [ ] **Step 2: Create activity detail/update/delete API**

Create `app/api/activities/[id]/route.ts`:

```typescript
import { NextRequest, NextResponse } from 'next/server';
import {
  getActivityById,
  updateActivity,
  deleteActivity,
} from '@/lib/activities';
import { isAuthenticated } from '@/lib/auth';

export async function GET(
  _request: NextRequest,
  { params }: { params: { id: string } }
) {
  const activity = await getActivityById(params.id);
  if (!activity) {
    return NextResponse.json({ error: '活动不存在' }, { status: 404 });
  }
  return NextResponse.json(activity);
}

export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  const authed = await isAuthenticated();
  if (!authed) {
    return NextResponse.json({ error: '未授权' }, { status: 401 });
  }

  const body = await request.json();
  const updated = await updateActivity(params.id, body);

  if (!updated) {
    return NextResponse.json({ error: '活动不存在' }, { status: 404 });
  }

  return NextResponse.json(updated);
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: { id: string } }
) {
  const authed = await isAuthenticated();
  if (!authed) {
    return NextResponse.json({ error: '未授权' }, { status: 401 });
  }

  const deleted = await deleteActivity(params.id);
  if (!deleted) {
    return NextResponse.json({ error: '活动不存在' }, { status: 404 });
  }

  return NextResponse.json({ success: true });
}
```

- [ ] **Step 3: Commit**

```bash
cd ~/uk-activities-hub
git add app/api/activities/
git commit -m "feat: add activities CRUD API routes"
```

---

## Task 6: Meetups API Routes

**Files:**
- Create: `app/api/meetups/route.ts`
- Create: `app/api/meetups/[id]/join/route.ts`

- [ ] **Step 1: Create meetups list/create API**

Create `app/api/meetups/route.ts`:

```typescript
import { NextRequest, NextResponse } from 'next/server';
import {
  getMeetupsByActivityId,
  createMeetup,
  generateMeetupId,
} from '@/lib/meetups';
import { Meetup } from '@/types';

export async function GET(request: NextRequest) {
  const activityId = request.nextUrl.searchParams.get('activityId');
  if (!activityId) {
    return NextResponse.json({ error: '缺少 activityId 参数' }, { status: 400 });
  }
  const meetups = await getMeetupsByActivityId(activityId);
  return NextResponse.json(meetups);
}

export async function POST(request: NextRequest) {
  const body = await request.json();

  if (!body.activityId || !body.organizerNickname || !body.organizerWechat || !body.maxParticipants) {
    return NextResponse.json({ error: '缺少必填字段' }, { status: 400 });
  }

  const meetup: Meetup = {
    id: generateMeetupId(),
    activityId: body.activityId,
    organizerNickname: body.organizerNickname,
    organizerWechat: body.organizerWechat,
    maxParticipants: body.maxParticipants,
    participants: [],
    note: body.note || '',
    createdAt: new Date().toISOString(),
  };

  const created = await createMeetup(meetup);
  return NextResponse.json(created, { status: 201 });
}
```

- [ ] **Step 2: Create join meetup API**

Create `app/api/meetups/[id]/join/route.ts`:

```typescript
import { NextRequest, NextResponse } from 'next/server';
import { joinMeetup } from '@/lib/meetups';

export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  const body = await request.json();

  if (!body.nickname || !body.wechat) {
    return NextResponse.json({ error: '缺少昵称或微信号' }, { status: 400 });
  }

  const result = await joinMeetup(params.id, {
    nickname: body.nickname,
    wechat: body.wechat,
    joinedAt: new Date().toISOString(),
  });

  if (!result) {
    return NextResponse.json({ error: '约伴不存在或已满员' }, { status: 400 });
  }

  return NextResponse.json(result);
}
```

- [ ] **Step 3: Commit**

```bash
cd ~/uk-activities-hub
git add app/api/meetups/
git commit -m "feat: add meetups CRUD and join API routes"
```

---

## Task 7: Shared Components — ActivityCard & CategoryTabs

**Files:**
- Create: `components/ActivityCard.tsx`
- Create: `components/CategoryTabs.tsx`

- [ ] **Step 1: Create ActivityCard component**

Create `components/ActivityCard.tsx`:

```tsx
import Link from 'next/link';
import { Activity, CATEGORIES } from '@/types';
import { isExpired } from '@/lib/activities';

interface Props {
  activity: Activity;
}

export default function ActivityCard({ activity }: Props) {
  const expired = isExpired(activity);
  const cat = CATEGORIES[activity.category];

  return (
    <Link href={`/activity/${activity.id}`}>
      <div
        className={`rounded-xl overflow-hidden bg-white shadow-sm mb-3 ${
          expired ? 'opacity-50' : ''
        }`}
      >
        {/* Image */}
        <div className="relative aspect-[16/10] bg-gray-100">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={activity.image}
            alt={activity.title}
            className="w-full h-full object-cover"
          />
          {/* Category badge */}
          <span className="absolute top-2 left-2 bg-black/60 text-white text-xs px-2 py-1 rounded-full">
            {cat.icon} {cat.label}
          </span>
          {/* Expired badge */}
          {expired && (
            <span className="absolute top-2 right-2 bg-gray-500 text-white text-xs px-2 py-1 rounded-full">
              已结束
            </span>
          )}
          {/* Featured badge */}
          {activity.featured && !expired && (
            <span className="absolute top-2 right-2 bg-primary text-white text-xs px-2 py-1 rounded-full">
              🔥 置顶
            </span>
          )}
        </div>

        {/* Content */}
        <div className="p-2.5">
          <h3 className="text-sm font-medium leading-snug line-clamp-2 text-gray-900">
            {activity.title}
          </h3>
          <div className="flex items-center gap-2 mt-1.5 text-xs text-gray-500">
            {activity.location && (
              <span className="flex items-center gap-0.5">📍 {activity.location}</span>
            )}
            <span>⏰ {activity.date.slice(5)}</span>
          </div>
        </div>
      </div>
    </Link>
  );
}
```

- [ ] **Step 2: Create CategoryTabs component**

Create `components/CategoryTabs.tsx`:

```tsx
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
```

- [ ] **Step 3: Add no-scrollbar utility to globals.css**

Append to `app/globals.css`:

```css
.no-scrollbar::-webkit-scrollbar {
  display: none;
}
.no-scrollbar {
  -ms-overflow-style: none;
  scrollbar-width: none;
}
```

- [ ] **Step 4: Commit**

```bash
cd ~/uk-activities-hub
git add components/ActivityCard.tsx components/CategoryTabs.tsx app/globals.css
git commit -m "feat: add ActivityCard and CategoryTabs components"
```

---

## Task 8: Home Page — Activity Waterfall Grid

**Files:**
- Create: `components/ActivityGrid.tsx`
- Modify: `app/page.tsx`

- [ ] **Step 1: Create ActivityGrid client component**

Create `components/ActivityGrid.tsx`:

```tsx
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

    // Sort: featured first, then by date desc, expired at bottom
    return [...list].sort((a, b) => {
      const aExpired = isExpired(a);
      const bExpired = isExpired(b);
      if (aExpired !== bExpired) return aExpired ? 1 : -1;
      if (a.featured !== b.featured) return a.featured ? -1 : 1;
      return new Date(b.date).getTime() - new Date(a.date).getTime();
    });
  }, [activities, category]);

  // Split into two columns for waterfall layout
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
            {leftCol.map((a) => (
              <ActivityCard key={a.id} activity={a} />
            ))}
          </div>
          <div className="flex-1 flex flex-col">
            {rightCol.map((a) => (
              <ActivityCard key={a.id} activity={a} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
```

- [ ] **Step 2: Create home page (server component)**

Replace `app/page.tsx`:

```tsx
import { getAllActivities } from '@/lib/activities';
import ActivityGrid from '@/components/ActivityGrid';

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  const activities = await getAllActivities();

  return (
    <main className="min-h-screen bg-[#f5f5f5]">
      {/* Header */}
      <div className="bg-white px-4 pt-6 pb-4">
        <h1 className="text-lg font-bold text-gray-900">🇬🇧 英国活动合集</h1>
        <p className="text-sm text-gray-500 mt-1">Jocelyn&apos;s UK Life</p>
      </div>

      {/* Activity Grid */}
      <div className="py-3">
        <ActivityGrid activities={activities} />
      </div>
    </main>
  );
}
```

- [ ] **Step 3: Verify build**

```bash
cd ~/uk-activities-hub
npm run build
```

Expected: Build succeeds.

- [ ] **Step 4: Commit**

```bash
cd ~/uk-activities-hub
git add components/ActivityGrid.tsx app/page.tsx
git commit -m "feat: add home page with waterfall activity grid"
```

---

## Task 9: Activity Detail Page with Meetups

**Files:**
- Create: `components/MeetupCard.tsx`
- Create: `components/MeetupFormModal.tsx`
- Create: `components/JoinMeetupModal.tsx`
- Create: `components/MeetupList.tsx`
- Create: `components/ShareButton.tsx`
- Create: `app/activity/[id]/page.tsx`

- [ ] **Step 1: Create ShareButton component**

Create `components/ShareButton.tsx`:

```tsx
'use client';

import { useState } from 'react';

interface Props {
  title: string;
  url: string;
}

export default function ShareButton({ title, url }: Props) {
  const [copied, setCopied] = useState(false);

  const handleShare = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback
      const input = document.createElement('input');
      input.value = url;
      document.body.appendChild(input);
      input.select();
      document.execCommand('copy');
      document.body.removeChild(input);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <button
      onClick={handleShare}
      className="w-full py-3 bg-gray-100 text-gray-700 rounded-xl text-sm font-medium"
    >
      {copied ? '✅ 链接已复制' : '📤 分享给朋友'}
    </button>
  );
}
```

- [ ] **Step 2: Create MeetupCard component**

Create `components/MeetupCard.tsx`:

```tsx
import { Meetup } from '@/types';

interface Props {
  meetup: Meetup;
  onJoin: (meetupId: string) => void;
}

export default function MeetupCard({ meetup, onJoin }: Props) {
  const isFull = meetup.participants.length >= meetup.maxParticipants;

  return (
    <div className="bg-white rounded-xl p-4 shadow-sm">
      <div className="flex items-center gap-2 mb-2">
        <div className="w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center text-sm">
          👤
        </div>
        <div>
          <div className="text-sm font-medium">{meetup.organizerNickname}</div>
          <div className="text-xs text-gray-500">微信号: {meetup.organizerWechat}</div>
        </div>
      </div>

      {meetup.note && (
        <p className="text-sm text-gray-600 mb-2">📝 {meetup.note}</p>
      )}

      <div className="flex items-center justify-between">
        <span className="text-xs text-gray-500">
          👥 已报 {meetup.participants.length}/{meetup.maxParticipants} 人
          {meetup.participants.length > 0 && (
            <span className="ml-1">
              ({meetup.participants.map((p) => p.nickname).join('、')})
            </span>
          )}
        </span>

        <button
          onClick={() => onJoin(meetup.id)}
          disabled={isFull}
          className={`px-3 py-1.5 rounded-full text-xs font-medium ${
            isFull
              ? 'bg-gray-200 text-gray-400 cursor-not-allowed'
              : 'bg-primary text-white'
          }`}
        >
          {isFull ? '已满员' : '报名参加'}
        </button>
      </div>
    </div>
  );
}
```

- [ ] **Step 3: Create MeetupFormModal component**

Create `components/MeetupFormModal.tsx`:

```tsx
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
    if (res.ok) {
      onSuccess();
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-end justify-center z-50" onClick={onClose}>
      <div
        className="bg-white rounded-t-2xl w-full max-w-[480px] p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <h3 className="text-lg font-bold mb-4">发起约伴</h3>
        <form onSubmit={handleSubmit} className="space-y-3">
          <input
            type="text"
            placeholder="你的昵称"
            required
            value={form.organizerNickname}
            onChange={(e) => setForm({ ...form, organizerNickname: e.target.value })}
            className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm"
          />
          <input
            type="text"
            placeholder="你的微信号"
            required
            value={form.organizerWechat}
            onChange={(e) => setForm({ ...form, organizerWechat: e.target.value })}
            className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm"
          />
          <div>
            <label className="text-sm text-gray-600 mb-1 block">人数上限</label>
            <div className="flex gap-2">
              {[2, 3, 4, 5, 6, 8, 10].map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => setForm({ ...form, maxParticipants: n })}
                  className={`px-3 py-1.5 rounded-full text-sm ${
                    form.maxParticipants === n
                      ? 'bg-primary text-white'
                      : 'bg-gray-100 text-gray-600'
                  }`}
                >
                  {n}
                </button>
              ))}
            </div>
          </div>
          <textarea
            placeholder="备注说明（如集合时间地点）"
            value={form.note}
            onChange={(e) => setForm({ ...form, note: e.target.value })}
            rows={3}
            className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm resize-none"
          />
          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 bg-primary text-white rounded-xl text-sm font-bold"
          >
            {loading ? '发布中...' : '发布约伴'}
          </button>
        </form>
      </div>
    </div>
  );
}
```

- [ ] **Step 4: Create JoinMeetupModal component**

Create `components/JoinMeetupModal.tsx`:

```tsx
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

    if (res.ok) {
      onSuccess();
    } else {
      const data = await res.json();
      setError(data.error || '报名失败');
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-end justify-center z-50" onClick={onClose}>
      <div
        className="bg-white rounded-t-2xl w-full max-w-[480px] p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <h3 className="text-lg font-bold mb-4">报名参加</h3>
        <form onSubmit={handleSubmit} className="space-y-3">
          <input
            type="text"
            placeholder="你的昵称"
            required
            value={form.nickname}
            onChange={(e) => setForm({ ...form, nickname: e.target.value })}
            className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm"
          />
          <input
            type="text"
            placeholder="你的微信号"
            required
            value={form.wechat}
            onChange={(e) => setForm({ ...form, wechat: e.target.value })}
            className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm"
          />
          {error && <p className="text-red-500 text-sm">{error}</p>}
          <p className="text-xs text-gray-500">
            ⚠️ 报名后你的微信号将对发起人和其他参与者可见
          </p>
          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 bg-primary text-white rounded-xl text-sm font-bold"
          >
            {loading ? '报名中...' : '确认报名'}
          </button>
        </form>
      </div>
    </div>
  );
}
```

- [ ] **Step 5: Create MeetupList client component**

Create `components/MeetupList.tsx`:

```tsx
'use client';

import { useState, useEffect, useCallback } from 'react';
import { Meetup } from '@/types';
import MeetupCard from './MeetupCard';
import MeetupFormModal from './MeetupFormModal';
import JoinMeetupModal from './JoinMeetupModal';

interface Props {
  activityId: string;
}

export default function MeetupList({ activityId }: Props) {
  const [meetups, setMeetups] = useState<Meetup[]>([]);
  const [showCreate, setShowCreate] = useState(false);
  const [joinMeetupId, setJoinMeetupId] = useState<string | null>(null);

  const fetchMeetups = useCallback(async () => {
    const res = await fetch(`/api/meetups?activityId=${activityId}`);
    if (res.ok) {
      setMeetups(await res.json());
    }
  }, [activityId]);

  useEffect(() => {
    fetchMeetups();
  }, [fetchMeetups]);

  return (
    <div className="px-4 py-6">
      <h2 className="text-base font-bold mb-3">约伴同行</h2>

      {meetups.length === 0 ? (
        <p className="text-sm text-gray-400 mb-3">还没有人发起约伴，快来第一个吧！</p>
      ) : (
        <div className="space-y-3 mb-4">
          {meetups.map((m) => (
            <MeetupCard
              key={m.id}
              meetup={m}
              onJoin={(id) => setJoinMeetupId(id)}
            />
          ))}
        </div>
      )}

      <button
        onClick={() => setShowCreate(true)}
        className="w-full py-3 border-2 border-dashed border-primary/30 text-primary rounded-xl text-sm font-medium"
      >
        + 发起约伴
      </button>

      {showCreate && (
        <MeetupFormModal
          activityId={activityId}
          onClose={() => setShowCreate(false)}
          onSuccess={() => {
            setShowCreate(false);
            fetchMeetups();
          }}
        />
      )}

      {joinMeetupId && (
        <JoinMeetupModal
          meetupId={joinMeetupId}
          onClose={() => setJoinMeetupId(null)}
          onSuccess={() => {
            setJoinMeetupId(null);
            fetchMeetups();
          }}
        />
      )}
    </div>
  );
}
```

- [ ] **Step 6: Create activity detail page**

Create `app/activity/[id]/page.tsx`:

```tsx
import { notFound } from 'next/navigation';
import { getActivityById, isExpired } from '@/lib/activities';
import { CATEGORIES } from '@/types';
import ShareButton from '@/components/ShareButton';
import MeetupList from '@/components/MeetupList';
import Link from 'next/link';

export const dynamic = 'force-dynamic';

interface Props {
  params: { id: string };
}

export async function generateMetadata({ params }: Props) {
  const activity = await getActivityById(params.id);
  if (!activity) return {};
  return {
    title: `${activity.title} | UK活动合集`,
    description: activity.description,
    openGraph: {
      title: activity.title,
      description: activity.description,
      images: [activity.image],
      type: 'article',
    },
  };
}

export default async function ActivityDetailPage({ params }: Props) {
  const activity = await getActivityById(params.id);
  if (!activity) notFound();

  const expired = isExpired(activity);
  const cat = CATEGORIES[activity.category];
  const shareUrl = `https://${process.env.VERCEL_URL || 'localhost:3000'}/activity/${activity.id}`;

  return (
    <main className="min-h-screen bg-[#f5f5f5]">
      {/* Back button */}
      <div className="bg-white px-4 py-3 flex items-center">
        <Link href="/" className="text-sm text-gray-600">← 返回</Link>
      </div>

      {/* Hero image */}
      <div className="relative aspect-[16/10] bg-gray-100">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={activity.image}
          alt={activity.title}
          className="w-full h-full object-cover"
        />
        {expired && (
          <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
            <span className="bg-gray-500 text-white px-4 py-2 rounded-full text-sm">
              ⏰ 该活动已结束
            </span>
          </div>
        )}
      </div>

      {/* Content */}
      <div className="bg-white px-4 py-4">
        <span className="text-xs bg-gray-100 px-2 py-1 rounded-full">
          {cat.icon} {cat.label}
        </span>

        <h1 className="text-lg font-bold mt-2">{activity.title}</h1>

        <div className="flex flex-wrap gap-3 mt-2 text-sm text-gray-500">
          {activity.location && <span>📍 {activity.location}</span>}
          <span>📅 {activity.date}</span>
        </div>

        <p className="text-sm text-gray-700 mt-3 leading-relaxed whitespace-pre-line">
          {activity.description}
        </p>
      </div>

      {/* Action buttons */}
      <div className="px-4 py-4 space-y-3">
        {!expired && (
          <a
            href={activity.link}
            target="_blank"
            rel="noopener noreferrer"
            className="block w-full py-3 bg-primary text-white rounded-xl text-sm font-bold text-center"
          >
            🔗 查看活动详情
          </a>
        )}
        <ShareButton title={activity.title} url={shareUrl} />
      </div>

      {/* Meetups section */}
      <div className="bg-white mt-2">
        <MeetupList activityId={activity.id} />
      </div>

      {/* Bottom padding */}
      <div className="h-8" />
    </main>
  );
}
```

- [ ] **Step 7: Verify build**

```bash
cd ~/uk-activities-hub
npm run build
```

Expected: Build succeeds.

- [ ] **Step 8: Commit**

```bash
cd ~/uk-activities-hub
git add components/ app/activity/
git commit -m "feat: add activity detail page with meetups and share"
```

---

## Task 10: Admin — Login & Activity List Page

**Files:**
- Create: `components/AdminGuard.tsx`
- Modify: `app/admin/page.tsx`

- [ ] **Step 1: Create AdminGuard client component**

Create `components/AdminGuard.tsx`:

```tsx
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

    if (res.ok) {
      setAuthenticated(true);
    } else {
      setError('密码错误');
    }
  };

  if (authenticated === null) {
    return <div className="flex items-center justify-center min-h-screen">加载中...</div>;
  }

  if (!authenticated) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-[#f5f5f5] px-4">
        <form onSubmit={handleLogin} className="bg-white rounded-2xl p-6 w-full max-w-sm shadow-sm">
          <h1 className="text-lg font-bold text-center mb-6">🔑 后台管理</h1>
          <input
            type="password"
            placeholder="请输入管理密码"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm mb-3"
          />
          {error && <p className="text-red-500 text-sm mb-3">{error}</p>}
          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 bg-primary text-white rounded-xl text-sm font-bold"
          >
            {loading ? '验证中...' : '登录'}
          </button>
        </form>
      </div>
    );
  }

  return <>{children}</>;
}
```

- [ ] **Step 2: Create admin page**

Create `app/admin/page.tsx`:

```tsx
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
    if (res.ok) {
      setActivities(activities.filter((a) => a.id !== id));
    }
  };

  return (
    <div className="min-h-screen bg-[#f5f5f5] px-4 py-4">
      <div className="flex items-center justify-between mb-4">
        <h1 className="text-lg font-bold">📋 活动管理</h1>
        <Link
          href="/admin/new"
          className="bg-primary text-white px-4 py-2 rounded-full text-sm font-medium"
        >
          + 添加活动
        </Link>
      </div>

      <div className="space-y-3">
        {activities.map((a) => {
          const expired = isExpired(a);
          const cat = CATEGORIES[a.category];
          return (
            <div
              key={a.id}
              className={`bg-white rounded-xl p-4 shadow-sm ${expired ? 'opacity-50' : ''}`}
            >
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <span className="text-xs">
                    {cat.icon} {cat.label}
                    {expired && ' · 已结束'}
                  </span>
                  <h3 className="text-sm font-medium mt-1">{a.title}</h3>
                  <p className="text-xs text-gray-500 mt-1">
                    {a.date} {a.location && `| ${a.location}`}
                  </p>
                </div>
                <div className="flex gap-2 ml-3">
                  <Link
                    href={`/admin/edit/${a.id}`}
                    className="text-blue-500 text-sm"
                  >
                    ✏️
                  </Link>
                  <button
                    onClick={() => handleDelete(a.id)}
                    className="text-red-500 text-sm"
                  >
                    🗑️
                  </button>
                </div>
              </div>
            </div>
          );
        })}

        {activities.length === 0 && (
          <div className="text-center text-gray-400 py-20">暂无活动，点击右上角添加</div>
        )}
      </div>
    </div>
  );
}

export default function AdminPage() {
  return (
    <AdminGuard>
      <AdminContent />
    </AdminGuard>
  );
}
```

- [ ] **Step 3: Commit**

```bash
cd ~/uk-activities-hub
git add components/AdminGuard.tsx app/admin/page.tsx
git commit -m "feat: add admin login and activity list page"
```

---

## Task 11: Admin — Create & Edit Activity Pages

**Files:**
- Create: `components/ActivityForm.tsx`
- Create: `app/admin/new/page.tsx`
- Create: `app/admin/edit/[id]/page.tsx`

- [ ] **Step 1: Create ActivityForm component**

Create `components/ActivityForm.tsx`:

```tsx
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

    const url = mode === 'create'
      ? '/api/activities'
      : `/api/activities/${initial?.id}`;
    const method = mode === 'create' ? 'POST' : 'PUT';

    const res = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form),
    });

    setLoading(false);

    if (res.ok) {
      router.push('/admin');
    } else {
      alert('保存失败，请检查必填字段');
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {/* Image URL */}
      <div>
        <label className="text-sm text-gray-600 mb-1 block">封面图片链接 *</label>
        <input
          type="url"
          placeholder="https://example.com/image.jpg"
          required
          value={form.image}
          onChange={(e) => setForm({ ...form, image: e.target.value })}
          className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm"
        />
        {form.image && (
          <div className="mt-2 aspect-[16/10] rounded-xl overflow-hidden bg-gray-100">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={form.image} alt="预览" className="w-full h-full object-cover" />
          </div>
        )}
      </div>

      {/* Title */}
      <div>
        <input
          type="text"
          placeholder="输入活动标题..."
          required
          value={form.title}
          onChange={(e) => setForm({ ...form, title: e.target.value })}
          className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm font-medium"
        />
      </div>

      {/* Description */}
      <div>
        <textarea
          placeholder="写下活动详情..."
          required
          rows={4}
          value={form.description}
          onChange={(e) => setForm({ ...form, description: e.target.value })}
          className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm resize-none"
        />
      </div>

      {/* Link */}
      <div>
        <label className="text-sm text-gray-600 mb-1 block">🔗 活动链接 *</label>
        <input
          type="url"
          placeholder="https://..."
          required
          value={form.link}
          onChange={(e) => setForm({ ...form, link: e.target.value })}
          className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm"
        />
      </div>

      {/* Date */}
      <div>
        <label className="text-sm text-gray-600 mb-1 block">📅 活动时间 *</label>
        <input
          type="date"
          required
          value={form.date}
          onChange={(e) => setForm({ ...form, date: e.target.value })}
          className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm"
        />
      </div>

      {/* Location */}
      <div>
        <label className="text-sm text-gray-600 mb-1 block">📍 地点</label>
        <input
          type="text"
          placeholder="选填"
          value={form.location}
          onChange={(e) => setForm({ ...form, location: e.target.value })}
          className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm"
        />
      </div>

      {/* Category */}
      <div>
        <label className="text-sm text-gray-600 mb-1 block">🏷️ 分类</label>
        <div className="flex gap-2 flex-wrap">
          {(Object.entries(CATEGORIES) as [Category, { label: string; icon: string }][]).map(
            ([key, val]) => (
              <button
                key={key}
                type="button"
                onClick={() => setForm({ ...form, category: key })}
                className={`px-3 py-1.5 rounded-full text-sm ${
                  form.category === key
                    ? 'bg-primary text-white'
                    : 'bg-gray-100 text-gray-600'
                }`}
              >
                {val.icon} {val.label}
              </button>
            )
          )}
        </div>
      </div>

      {/* Featured */}
      <div className="flex items-center gap-3">
        <label className="text-sm text-gray-600">📌 置顶</label>
        <button
          type="button"
          onClick={() => setForm({ ...form, featured: !form.featured })}
          className={`w-12 h-6 rounded-full transition-colors ${
            form.featured ? 'bg-primary' : 'bg-gray-300'
          }`}
        >
          <div
            className={`w-5 h-5 bg-white rounded-full shadow transition-transform ${
              form.featured ? 'translate-x-6' : 'translate-x-0.5'
            }`}
          />
        </button>
      </div>

      {/* Submit */}
      <button
        type="submit"
        disabled={loading}
        className="w-full py-3 bg-primary text-white rounded-xl text-sm font-bold"
      >
        {loading ? '保存中...' : mode === 'create' ? '发布活动' : '保存修改'}
      </button>
    </form>
  );
}
```

- [ ] **Step 2: Create new activity page**

Create `app/admin/new/page.tsx`:

```tsx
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
```

- [ ] **Step 3: Create edit activity page**

Create `app/admin/edit/[id]/page.tsx`:

```tsx
import { notFound } from 'next/navigation';
import { getActivityById } from '@/lib/activities';
import AdminGuard from '@/components/AdminGuard';
import ActivityForm from '@/components/ActivityForm';
import Link from 'next/link';

export const dynamic = 'force-dynamic';

interface Props {
  params: { id: string };
}

export default async function EditActivityPage({ params }: Props) {
  const activity = await getActivityById(params.id);
  if (!activity) notFound();

  return (
    <AdminGuard>
      <div className="min-h-screen bg-[#f5f5f5] px-4 py-4">
        <div className="flex items-center mb-4">
          <Link href="/admin" className="text-sm text-gray-600 mr-3">← 返回</Link>
          <h1 className="text-lg font-bold">编辑活动</h1>
        </div>
        <div className="bg-white rounded-2xl p-4 shadow-sm">
          <ActivityForm mode="edit" initial={activity} />
        </div>
      </div>
    </AdminGuard>
  );
}
```

- [ ] **Step 4: Verify build**

```bash
cd ~/uk-activities-hub
npm run build
```

Expected: Build succeeds.

- [ ] **Step 5: Commit**

```bash
cd ~/uk-activities-hub
git add components/ActivityForm.tsx app/admin/new/ app/admin/edit/
git commit -m "feat: add admin create and edit activity pages"
```

---

## Task 12: Vercel Deployment & KV Setup

**Files:**
- Modify: `.env.local` (actual credentials)

- [ ] **Step 1: Install Vercel CLI and link project**

```bash
cd ~/uk-activities-hub
npx vercel link
```

Follow prompts to create/link a Vercel project.

- [ ] **Step 2: Create Vercel KV store**

```bash
npx vercel kv create
```

Name it `uk-activities-kv`. This will add KV_REST_API_URL and KV_REST_API_TOKEN to your Vercel project.

- [ ] **Step 3: Pull environment variables**

```bash
npx vercel env pull .env.local
```

This fills in the KV credentials in `.env.local`.

- [ ] **Step 4: Set admin password in Vercel**

```bash
npx vercel env add ADMIN_PASSWORD
```

Enter your chosen password when prompted.

- [ ] **Step 5: Deploy to Vercel**

```bash
npx vercel --prod
```

Expected: Deployment succeeds, gives you a URL like `uk-activities-hub-xxx.vercel.app`.

- [ ] **Step 6: Test the deployed app**

1. Open the URL in mobile browser — should see empty activity grid
2. Go to `/admin` — should see login form
3. Login with your password
4. Create a test activity
5. Go back to home page — should see the activity card
6. Click the card — should see detail page
7. Test "发起约伴" and "报名参加"
8. Test "分享给朋友" — should copy link

- [ ] **Step 7: Commit final state**

```bash
cd ~/uk-activities-hub
git add -A
git commit -m "chore: deploy to Vercel with KV storage"
```

---

## Task 13: Final Polish & Edge Cases

**Files:**
- Modify: `app/page.tsx` (if needed)
- Modify: `components/ActivityCard.tsx` (if needed)

- [ ] **Step 1: Add loading states**

Verify that all pages handle loading states gracefully (no flash of empty content). The current implementation uses `force-dynamic` which means fresh data on each request — confirm this is acceptable for the Vercel KV free tier (3000 reads/day).

- [ ] **Step 2: Test expired activity behavior**

1. Create a test activity with a past date
2. Verify it shows as grayed out with "已结束" badge
3. Verify it sorts to the bottom of the grid
4. Verify the detail page shows "该活动已结束" overlay
5. Verify the "查看详情" button is hidden for expired activities

- [ ] **Step 3: Test meetup flow end-to-end**

1. Open an activity detail page
2. Click "发起约伴" — fill form — submit
3. Verify the meetup card appears
4. Open in a different browser/device
5. Click "报名参加" — fill form — submit
6. Verify participant count updates
7. Continue until full — verify button becomes disabled

- [ ] **Step 4: Test share functionality**

1. Click "分享给朋友" on an activity detail page
2. Verify link is copied to clipboard
3. Paste in browser — should open the correct activity page

- [ ] **Step 5: Final commit**

```bash
cd ~/uk-activities-hub
git add -A
git commit -m "chore: final polish and edge case fixes"
```
