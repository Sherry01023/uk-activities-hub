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
    if (res.ok) setMeetups(await res.json());
  }, [activityId]);

  useEffect(() => { fetchMeetups(); }, [fetchMeetups]);

  return (
    <div className="px-4 py-6">
      <h2 className="text-base font-bold mb-3">约伴同行</h2>
      {meetups.length === 0 ? (
        <p className="text-sm text-gray-400 mb-3">还没有人发起约伴，快来第一个吧！</p>
      ) : (
        <div className="space-y-3 mb-4">
          {meetups.map((m) => <MeetupCard key={m.id} meetup={m} onJoin={(id) => setJoinMeetupId(id)} />)}
        </div>
      )}
      <button onClick={() => setShowCreate(true)}
        className="w-full py-3 border-2 border-dashed border-primary/30 text-primary rounded-xl text-sm font-medium">
        + 发起约伴
      </button>
      {showCreate && <MeetupFormModal activityId={activityId} onClose={() => setShowCreate(false)} onSuccess={() => { setShowCreate(false); fetchMeetups(); }} />}
      {joinMeetupId && <JoinMeetupModal meetupId={joinMeetupId} onClose={() => setJoinMeetupId(null)} onSuccess={() => { setJoinMeetupId(null); fetchMeetups(); }} />}
    </div>
  );
}
