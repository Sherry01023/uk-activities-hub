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
        <div className="w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center text-sm">👤</div>
        <div>
          <div className="text-sm font-medium">{meetup.organizerNickname}</div>
          <div className="text-xs text-gray-500">微信号: {meetup.organizerWechat}</div>
        </div>
      </div>
      {meetup.note && <p className="text-sm text-gray-600 mb-2">📝 {meetup.note}</p>}
      <div className="flex items-center justify-between">
        <span className="text-xs text-gray-500">
          👥 已报 {meetup.participants.length}/{meetup.maxParticipants} 人
          {meetup.participants.length > 0 && (
            <span className="ml-1">({meetup.participants.map((p) => p.nickname).join('、')})</span>
          )}
        </span>
        <button
          onClick={() => onJoin(meetup.id)}
          disabled={isFull}
          className={`px-3 py-1.5 rounded-full text-xs font-medium ${
            isFull ? 'bg-gray-200 text-gray-400 cursor-not-allowed' : 'bg-primary text-white'
          }`}
        >
          {isFull ? '已满员' : '报名参加'}
        </button>
      </div>
    </div>
  );
}
