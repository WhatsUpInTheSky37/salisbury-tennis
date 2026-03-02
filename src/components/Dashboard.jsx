import React from 'react';
import { useApp } from '../AppContext.jsx';
import {
  Trophy,
  TrendingUp,
  TrendingDown,
  Calendar,
  Target,
  Flame,
  ChevronRight,
  Clock,
  MapPin,
} from 'lucide-react';

export default function Dashboard({ setCurrentPage }) {
  const { state, getPlayerRecord, getPlayerRecordBySurface, getPlayerRecordByType, getStreak, getRecentForm, getPlayerById } = useApp();
  const user = state.currentUser;
  const record = getPlayerRecord(user.id);
  const bySurface = getPlayerRecordBySurface(user.id);
  const byType = getPlayerRecordByType(user.id);
  const streak = getStreak(user.id);
  const recentForm = getRecentForm(user.id);
  const winPct = record.total > 0 ? ((record.wins / record.total) * 100).toFixed(0) : 0;

  const upcomingMatches = state.matches
    .filter(
      (m) =>
        (m.status === 'scheduled' || m.status === 'open') &&
        (m.player1Id === user.id || m.player2Id === user.id)
    )
    .sort((a, b) => new Date(a.date) - new Date(b.date))
    .slice(0, 5);

  const recentMatches = state.matches
    .filter(
      (m) =>
        m.status === 'completed' &&
        (m.player1Id === user.id || m.player2Id === user.id)
    )
    .sort((a, b) => new Date(b.date) - new Date(a.date))
    .slice(0, 5);

  const pendingRequests = state.matchRequests.filter(
    (r) => r.toId === user.id && r.status === 'pending'
  );

  const surfaceColors = {
    Hard: 'bg-surface-hard',
    Clay: 'bg-surface-clay',
    Grass: 'bg-surface-grass',
    Indoor: 'bg-surface-indoor',
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-6 space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-800">
            Welcome back, {user.name.split(' ')[0]}!
          </h2>
          <p className="text-gray-500 text-sm mt-1">Here&apos;s your tennis overview</p>
        </div>
        <button
          onClick={() => setCurrentPage('find')}
          className="px-4 py-2 bg-court-green text-white font-semibold rounded-lg hover:bg-court-light transition-colors shadow-md flex items-center gap-2"
        >
          <Target size={18} />
          Find a Match
        </button>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          icon={<Trophy size={24} className="text-yellow-500" />}
          label="Overall Record"
          value={`${record.wins}W - ${record.losses}L`}
          sub={`${winPct}% win rate`}
          color="bg-yellow-50 border-yellow-200"
        />
        <StatCard
          icon={
            streak.type === 'W' ? (
              <Flame size={24} className="text-orange-500" />
            ) : (
              <TrendingDown size={24} className="text-red-500" />
            )
          }
          label="Current Streak"
          value={
            streak.count > 0
              ? `${streak.count} ${streak.type === 'W' ? 'Win' : 'Loss'}${streak.count > 1 ? 's' : ''}`
              : 'No matches'
          }
          sub={streak.type === 'W' ? 'Keep it going!' : streak.count > 0 ? 'Time for a comeback' : 'Play your first match'}
          color={streak.type === 'W' ? 'bg-orange-50 border-orange-200' : 'bg-red-50 border-red-200'}
        />
        <StatCard
          icon={<TrendingUp size={24} className="text-court-green" />}
          label="Matches Played"
          value={record.total}
          sub={`Since ${user.joinDate}`}
          color="bg-green-50 border-green-200"
        />
        <StatCard
          icon={<Calendar size={24} className="text-blue-500" />}
          label="Upcoming"
          value={upcomingMatches.length}
          sub={upcomingMatches.length > 0 ? `Next: ${upcomingMatches[0]?.date}` : 'None scheduled'}
          color="bg-blue-50 border-blue-200"
        />
      </div>

      {/* Recent Form */}
      {recentForm.length > 0 && (
        <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-sm">
          <h3 className="text-sm font-semibold text-gray-700 mb-3">Recent Form (Last {recentForm.length} matches)</h3>
          <div className="flex gap-1.5">
            {recentForm.map((r, i) => (
              <span
                key={i}
                className={`w-9 h-9 rounded-lg flex items-center justify-center text-sm font-bold text-white ${
                  r === 'W' ? 'bg-win' : 'bg-loss'
                }`}
              >
                {r}
              </span>
            ))}
          </div>
        </div>
      )}

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Record by Surface */}
        <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-sm">
          <h3 className="text-sm font-semibold text-gray-700 mb-3">Record by Surface</h3>
          {Object.keys(bySurface).length > 0 ? (
            <div className="space-y-3">
              {Object.entries(bySurface).map(([surface, rec]) => (
                <div key={surface} className="flex items-center gap-3">
                  <span className={`w-3 h-3 rounded-full ${surfaceColors[surface] || 'bg-gray-400'}`} />
                  <span className="text-sm text-gray-600 w-16">{surface}</span>
                  <div className="flex-1 bg-gray-100 rounded-full h-2.5 overflow-hidden">
                    <div
                      className="h-full bg-win rounded-full"
                      style={{
                        width: `${((rec.wins / (rec.wins + rec.losses)) * 100).toFixed(0)}%`,
                      }}
                    />
                  </div>
                  <span className="text-sm font-semibold text-gray-700 w-16 text-right">
                    {rec.wins}W - {rec.losses}L
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-gray-400">No matches recorded yet</p>
          )}
        </div>

        {/* Record by Match Type */}
        <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-sm">
          <h3 className="text-sm font-semibold text-gray-700 mb-3">Record by Match Type</h3>
          {Object.keys(byType).length > 0 ? (
            <div className="space-y-3">
              {Object.entries(byType).map(([type, rec]) => (
                <div key={type} className="flex items-center justify-between bg-gray-50 rounded-lg px-4 py-2.5">
                  <span className="text-sm font-medium text-gray-700">{type}</span>
                  <div className="flex items-center gap-3">
                    <span className="text-sm text-win font-semibold">{rec.wins}W</span>
                    <span className="text-gray-300">|</span>
                    <span className="text-sm text-loss font-semibold">{rec.losses}L</span>
                    <span className="text-xs text-gray-400">
                      ({((rec.wins / (rec.wins + rec.losses)) * 100).toFixed(0)}%)
                    </span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-gray-400">No matches recorded yet</p>
          )}
        </div>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Upcoming Matches */}
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
          <div className="px-5 py-4 border-b border-gray-100 flex justify-between items-center">
            <h3 className="font-semibold text-gray-800">Upcoming Matches</h3>
            <button
              onClick={() => setCurrentPage('matches')}
              className="text-court-green text-sm font-medium hover:underline flex items-center gap-1"
            >
              View all <ChevronRight size={14} />
            </button>
          </div>
          {upcomingMatches.length > 0 ? (
            <div className="divide-y divide-gray-50">
              {upcomingMatches.map((match) => {
                const opponentId = match.player1Id === user.id ? match.player2Id : match.player1Id;
                const opponent = opponentId ? getPlayerById(opponentId) : null;
                return (
                  <div key={match.id} className="px-5 py-3 flex items-center gap-3 hover:bg-gray-50">
                    <div className="w-10 h-10 rounded-full bg-court-line flex items-center justify-center">
                      {opponent ? (
                        <img src={opponent.avatar} alt="" className="w-10 h-10 rounded-full" />
                      ) : (
                        <span className="text-court-green text-xs font-bold">TBD</span>
                      )}
                    </div>
                    <div className="flex-1">
                      <p className="text-sm font-semibold text-gray-800">
                        vs {opponent?.name || 'Open Spot'}
                      </p>
                      <div className="flex items-center gap-2 text-xs text-gray-400 mt-0.5">
                        <Clock size={12} />
                        {match.date} at {match.time}
                        <MapPin size={12} />
                        {match.location}
                      </div>
                    </div>
                    <span className="text-xs font-medium px-2 py-1 rounded-full bg-blue-50 text-blue-600">
                      {match.matchType}
                    </span>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="p-6 text-center text-gray-400 text-sm">
              No upcoming matches.{' '}
              <button
                onClick={() => setCurrentPage('matches')}
                className="text-court-green font-medium hover:underline"
              >
                Schedule one!
              </button>
            </div>
          )}
        </div>

        {/* Recent Results */}
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
          <div className="px-5 py-4 border-b border-gray-100 flex justify-between items-center">
            <h3 className="font-semibold text-gray-800">Recent Results</h3>
            <button
              onClick={() => setCurrentPage('scoring')}
              className="text-court-green text-sm font-medium hover:underline flex items-center gap-1"
            >
              View all <ChevronRight size={14} />
            </button>
          </div>
          {recentMatches.length > 0 ? (
            <div className="divide-y divide-gray-50">
              {recentMatches.map((match) => {
                const opponentId = match.player1Id === user.id ? match.player2Id : match.player1Id;
                const opponent = getPlayerById(opponentId);
                const won = match.winnerId === user.id;
                return (
                  <div key={match.id} className="px-5 py-3 flex items-center gap-3 hover:bg-gray-50">
                    <span
                      className={`w-8 h-8 rounded-lg flex items-center justify-center text-xs font-bold text-white ${
                        won ? 'bg-win' : 'bg-loss'
                      }`}
                    >
                      {won ? 'W' : 'L'}
                    </span>
                    <div className="flex-1">
                      <p className="text-sm font-semibold text-gray-800">
                        vs {opponent?.name || 'Unknown'}
                      </p>
                      <p className="text-xs text-gray-400 mt-0.5">
                        {match.scores.map((s) => `${s.p1}-${s.p2}`).join(', ')} — {match.date}
                      </p>
                    </div>
                    <span className="text-xs text-gray-400">{match.surface}</span>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="p-6 text-center text-gray-400 text-sm">
              No matches recorded yet
            </div>
          )}
        </div>
      </div>

      {/* Pending Requests */}
      {pendingRequests.length > 0 && (
        <div className="bg-yellow-50 rounded-xl border border-yellow-200 p-5 shadow-sm">
          <h3 className="font-semibold text-yellow-800 mb-3">
            Pending Match Requests ({pendingRequests.length})
          </h3>
          <div className="space-y-2">
            {pendingRequests.map((req) => {
              const from = getPlayerById(req.fromId);
              return (
                <div
                  key={req.id}
                  className="flex items-center gap-3 bg-white rounded-lg px-4 py-3 border border-yellow-200"
                >
                  <img src={from?.avatar} alt="" className="w-9 h-9 rounded-full" />
                  <div className="flex-1">
                    <p className="text-sm font-semibold text-gray-800">{from?.name}</p>
                    <p className="text-xs text-gray-500">{req.message}</p>
                  </div>
                  <div className="flex gap-2">
                    <button className="px-3 py-1 bg-green-600 text-white text-xs font-semibold rounded-lg hover:bg-green-700">
                      Accept
                    </button>
                    <button className="px-3 py-1 bg-red-500 text-white text-xs font-semibold rounded-lg hover:bg-red-600">
                      Decline
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

function StatCard({ icon, label, value, sub, color }) {
  return (
    <div className={`rounded-xl border p-4 ${color} shadow-sm`}>
      <div className="flex items-center gap-3 mb-2">
        {icon}
        <span className="text-xs font-medium text-gray-500 uppercase tracking-wide">{label}</span>
      </div>
      <p className="text-2xl font-bold text-gray-800">{value}</p>
      <p className="text-xs text-gray-500 mt-1">{sub}</p>
    </div>
  );
}
