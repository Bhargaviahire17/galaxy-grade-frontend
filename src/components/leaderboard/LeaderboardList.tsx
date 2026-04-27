'use client';

import { LeaderboardItem } from './LeaderboardItem';
import type { LeaderboardEntry } from '@/services/leaderboard.service';

interface LeaderboardListProps {
  entries: LeaderboardEntry[];
  currentUserId?: string;
}

export function LeaderboardList({ entries, currentUserId }: LeaderboardListProps) {
  if (entries.length === 0) {
    return null;
  }

  return (
    <div className="space-y-3">
      {entries.map((entry) => (
        <LeaderboardItem
          key={entry.user.id}
          entry={entry}
          isCurrentUser={entry.user.id === currentUserId}
        />
      ))}
    </div>
  );
}

export default LeaderboardList;
