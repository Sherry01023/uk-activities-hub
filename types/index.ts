export type Category = 'free' | 'event' | 'food' | 'online';

export interface Activity {
  id: string;
  title: string;
  category: Category;
  description: string;
  link: string;
  image: string;
  startDate: string;
  endDate?: string;
  location?: string;
  featured: boolean;
  createdAt: string;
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
