import React, { useState } from 'react';
import { useApp } from '../AppContext.jsx';
import { Trophy, Medal, Flame, TrendingUp, Crown } from 'lucide-react';

export default function Leaderboard() {
  const { state, getPlayerRecord, getStreak } = useApp();
  const [sortBy, setSortBy] = useState('winPct');

  const playerStats = state.players
    .map((p) => {
      const record = getPlayerRecord(p.id);
      const streak = getStreak(p.id);
      const winPct = record.total > 0 ? (record.wins / record.total) * 100 : 0;
      return { ...p, record, streak, winPct };
    })
    .filter((p) => {
      if (sortBy === 'winPct') return p.record.total >= 2;
      return true;
    })
    .sort((a, b) => {
      if (sortBy === 'winPct') return b.winPct - a.winPct;
      if (sortBy === 'wins') return b.record.wins - a.record.wins;
      if (sortBy === 'streak') {
        const aVal = a.streak.type === 'W' ? a.streak.count : 0;
        const bVal = b.streak.type === 'W' ? b.streak.count : 0;
        return bVal - aVal;
      }
      return 0;
    });

  const getMedalColor = (idx) => {
    if (idx === 0) return 'text-yellow-500';
    if (idx === 1) return 'text-gray-400';
    if (idx === 2) return 'text-amber-600';
    return 'text-gray-300';
  };

  const getRankBg = (idx) => {
    if (idx === 0) return 'bg-gradient-to-r from-yellow-50 to-yellow-100 border-yellow-300';
    if (idx === 1) return 'bg-gradient-to-r from-gray-50 to-gray-100 border-gray-300';
    if (idx === 2) return 'bg-gradient-to-r from-amber-50 to-orange-50 border-amber-300';
    return 'bg-white border-gray-200';
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-6 space-y-6">
      <div className="text-center">
        <h2 className="text-2xl font-bold text-gray-800 flex items-center justify-center gap-2">
          <Trophy size={28} className="text-yellow-500" />
          Leaderboard
        </h2>
        <p className="text-gray-500 text-sm mt-1">See who&apos;s dominating the courts</p>
      </div>

      {/* Sort Options */}
      <div className="flex justify-center gap-2">
        {[
          { id: 'winPct', label: 'Win %', icon: TrendingUp },
          { id: 'wins', label: 'Total Wins', icon: Trophy },
          { id: 'streak', label: 'Win Streak', icon: Flame },
        ].map((opt) => {
          const Icon = opt.icon;
          return (
            <button
              key={opt.id}
              onClick={() => setSortBy(opt.id)}
              className={`flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-medium border transition-colors ${
                sortBy === opt.id
                  ? 'bg-court-green text-white border-court-green'
                  : 'bg-white text-gray-600 border-gray-300 hover:border-court-green'
              }`}
            >
              <Icon size={14} />
              {opt.label}
            </button>
          );
        })}
      </div>

      {sortBy === 'winPct' && (
        <p className="text-center text-xs text-gray-400">Minimum 2 matches to qualify</p>
      )}

      {/* Leaderboard */}
      <div className="space-y-2">
        {playerStats.map((player, idx) => (
          <div
            key={player.id}
            className={`rounded-xl border p-4 flex items-center gap-4 transition-shadow hover:shadow-md ${getRankBg(idx)}`}
          >
            <div className="w-10 text-center shrink-0">
              {idx < 3 ? (
                <Medal size={28} className={getMedalColor(idx)} />
              ) : (
                <span className="text-lg font-bold text-gray-400">#{idx + 1}</span>
              )}
            </div>
            <img src={player.avatar} alt="" className="w-12 h-12 rounded-full border-2 border-white shadow-sm shrink-0" />
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <p className="font-bold text-gray-800 truncate">{player.name}</p>
                {idx === 0 && <Crown size={16} className="text-yellow-500 shrink-0" />}
              </div>
              <div className="flex items-center gap-3 text-xs text-gray-500 mt-0.5">
                <span>NTRP {player.skillLevel}</span>
                <span>{player.location}</span>
              </div>
            </div>
            <div className="text-right shrink-0 space-y-1">
              <div className="text-lg font-bold text-gray-800">
                {sortBy === 'winPct' && `${player.winPct.toFixed(0)}%`}
                {sortBy === 'wins' && `${player.record.wins} W`}
                {sortBy === 'streak' && (
                  <span className={player.streak.type === 'W' ? 'text-win' : 'text-gray-400'}>
                    {player.streak.type === 'W' ? player.streak.count : 0}
                  </span>
                )}
              </div>
              <div className="text-xs text-gray-400">
                {player.record.wins}W - {player.record.losses}L
              </div>
              {player.streak.count > 0 && player.streak.type === 'W' && (
                <div className="flex items-center gap-1 text-xs text-orange-500 justify-end">
                  <Flame size={12} />
                  {player.streak.count} streak
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
