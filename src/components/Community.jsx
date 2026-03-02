import React from 'react';
import { useApp } from '../AppContext.jsx';
import { Activity, Trophy, Calendar, MapPin, Clock, Users } from 'lucide-react';

export default function Community() {
  const { state, getPlayerById } = useApp();

  const recentActivity = state.matches
    .filter((m) => m.status === 'completed')
    .sort((a, b) => new Date(b.date) - new Date(a.date))
    .slice(0, 15);

  const totalMatches = state.matches.filter((m) => m.status === 'completed').length;
  const activePlayers = new Set();
  state.matches.forEach((m) => {
    if (m.status === 'completed') {
      activePlayers.add(m.player1Id);
      activePlayers.add(m.player2Id);
    }
  });

  return (
    <div className="max-w-4xl mx-auto px-4 py-6 space-y-6">
      <div className="text-center">
        <h2 className="text-2xl font-bold text-gray-800 flex items-center justify-center gap-2">
          <Users size={28} className="text-court-green" />
          Community
        </h2>
        <p className="text-gray-500 text-sm mt-1">See what&apos;s happening on the courts</p>
      </div>

      {/* Community Stats */}
      <div className="grid grid-cols-3 gap-4">
        <div className="bg-white rounded-xl border border-gray-200 p-4 text-center shadow-sm">
          <Users size={24} className="mx-auto text-court-green mb-2" />
          <p className="text-2xl font-bold text-gray-800">{state.players.length}</p>
          <p className="text-xs text-gray-500">Players</p>
        </div>
        <div className="bg-white rounded-xl border border-gray-200 p-4 text-center shadow-sm">
          <Trophy size={24} className="mx-auto text-yellow-500 mb-2" />
          <p className="text-2xl font-bold text-gray-800">{totalMatches}</p>
          <p className="text-xs text-gray-500">Matches Played</p>
        </div>
        <div className="bg-white rounded-xl border border-gray-200 p-4 text-center shadow-sm">
          <Activity size={24} className="mx-auto text-blue-500 mb-2" />
          <p className="text-2xl font-bold text-gray-800">{activePlayers.size}</p>
          <p className="text-xs text-gray-500">Active Players</p>
        </div>
      </div>

      {/* Activity Feed */}
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
        <div className="px-5 py-4 border-b border-gray-100">
          <h3 className="font-semibold text-gray-800 flex items-center gap-2">
            <Activity size={18} className="text-court-green" />
            Recent Activity
          </h3>
        </div>
        <div className="divide-y divide-gray-50">
          {recentActivity.map((match) => {
            const p1 = getPlayerById(match.player1Id);
            const p2 = getPlayerById(match.player2Id);
            const winner = getPlayerById(match.winnerId);
            const loser = match.winnerId === match.player1Id ? p2 : p1;
            const winnerScores = match.scores
              .map((s) =>
                match.winnerId === match.player1Id ? s.p1 : s.p2
              );
            const loserScores = match.scores
              .map((s) =>
                match.winnerId === match.player1Id ? s.p2 : s.p1
              );
            return (
              <div key={match.id} className="px-5 py-4 hover:bg-gray-50 transition-colors">
                <div className="flex items-start gap-3">
                  <div className="relative shrink-0">
                    <img src={winner?.avatar} alt="" className="w-10 h-10 rounded-full" />
                    <div className="absolute -bottom-1 -right-1 w-5 h-5 bg-win rounded-full flex items-center justify-center">
                      <Trophy size={10} className="text-white" />
                    </div>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-gray-800">
                      <span className="font-bold">{winner?.name}</span>
                      {' defeated '}
                      <span className="font-semibold text-gray-600">{loser?.name}</span>
                    </p>
                    <div className="flex items-center gap-2 mt-1">
                      {match.scores.map((s, i) => (
                        <span
                          key={i}
                          className="text-xs font-bold bg-gray-100 text-gray-700 px-1.5 py-0.5 rounded"
                        >
                          {match.winnerId === match.player1Id ? s.p1 : s.p2}-
                          {match.winnerId === match.player1Id ? s.p2 : s.p1}
                          {s.tiebreak && <sup className="text-[8px] ml-0.5">TB</sup>}
                        </span>
                      ))}
                      <span className="text-xs text-gray-400">{match.matchType}</span>
                    </div>
                    <div className="flex items-center gap-3 mt-1.5 text-[11px] text-gray-400">
                      <span className="flex items-center gap-1">
                        <Calendar size={10} /> {match.date}
                      </span>
                      <span className="flex items-center gap-1">
                        <MapPin size={10} /> {match.location}
                      </span>
                      <span className="flex items-center gap-1">
                        <Clock size={10} /> {match.surface}
                      </span>
                    </div>
                    {match.notes && (
                      <p className="text-xs text-gray-400 mt-1.5 italic">&quot;{match.notes}&quot;</p>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
