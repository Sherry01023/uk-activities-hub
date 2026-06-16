import kv from './kv';
import { Meetup, Participant } from '@/types';

const MEETUPS_KEY = 'meetups';

export async function getAllMeetups(): Promise<Meetup[]> {
  const meetups = await kv.get<Meetup[]>(MEETUPS_KEY);
  return meetups || [];
}

export async function getMeetupsByActivityId(activityId: string): Promise<Meetup[]> {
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

export async function joinMeetup(meetupId: string, participant: Participant): Promise<Meetup | null> {
  const meetups = await getAllMeetups();
  const index = meetups.findIndex((m) => m.id === meetupId);
  if (index === -1) return null;
  const meetup = meetups[index];
  if (meetup.participants.length >= meetup.maxParticipants) return null;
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
