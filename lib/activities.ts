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
  activities.unshift(activity);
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
  const end = activity.endDate || activity.startDate;
  return new Date(end) < new Date(new Date().toDateString());
}
