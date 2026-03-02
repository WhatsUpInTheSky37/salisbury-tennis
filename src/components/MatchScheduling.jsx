import React, { useState } from 'react';
import { useApp } from '../AppContext.jsx';
import {
  Calendar,
  Clock,
  MapPin,
  Plus,
  X,
  Users,
  Lock,
  Globe,
  ChevronDown,
  Trash2,
  UserPlus,
  AlertCircle,
} from 'lucide-react';

const MATCH_TYPES = ['Singles', 'Doubles', 'Mixed Doubles', 'Practice Rally', 'Tournament'];
const SURFACES = ['Hard', 'Clay', 'Grass', 'Indoor'];

export default function MatchScheduling() {
  const { state, dispatch, getPlayerById } = useApp();
  const [showCreate, setShowCreate] = useState(false);
  const [tab, setTab] = useState('upcoming');
  const [form, setForm] = useState({
    date: '',
    time: '',
    location: '',
    matchType: 'Singles',
    surface: 'Hard',
    sets: 3,
    isOpen: true,
    skillRange: [2.0, 5.0],
    notes: '',
  });
  const [confirmCancel, setConfirmCancel] = useState(null);

  const user = state.currentUser;

  const upcomingMatches = state.matches
    .filter((m) => m.status === 'scheduled' || m.status === 'open')
    .sort((a, b) => new Date(a.date) - new Date(b.date));

  const myUpcoming = upcomingMatches.filter(
    (m) => m.player1Id === user.id || m.player2Id === user.id
  );

  const openMatches = upcomingMatches.filter(
    (m) => m.isOpen && m.player1Id !== user.id && m.player2Id !== user.id
  );

  const handleCreate = (e) => {
    e.preventDefault();
    dispatch({
      type: 'CREATE_MATCH',
      payload: {
        player1Id: user.id,
        player2Id: form.isOpen ? null : null,
        date: form.date,
        time: form.time,
        location: form.location,
        matchType: form.matchType,
        surface: form.surface,
        sets: form.sets,
        status: form.isOpen ? 'open' : 'scheduled',
        isOpen: form.isOpen,
        skillRange: form.skillRange,
        notes: form.notes,
      },
    });
    setShowCreate(false);
    setForm({
      date: '',
      time: '',
      location: '',
      matchType: 'Singles',
      surface: 'Hard',
      sets: 3,
      isOpen: true,
      skillRange: [2.0, 5.0],
      notes: '',
    });
  };

  const handleJoin = (matchId) => {
    dispatch({
      type: 'JOIN_MATCH',
      payload: { matchId, playerId: user.id },
    });
  };

  const handleCancel = (matchId) => {
    dispatch({ type: 'CANCEL_MATCH', payload: matchId });
    setConfirmCancel(null);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-6 space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-800">Matches</h2>
          <p className="text-gray-500 text-sm mt-1">Schedule, join, and manage your matches</p>
        </div>
        <button
          onClick={() => setShowCreate(true)}
          className="px-4 py-2 bg-court-green text-white font-semibold rounded-lg hover:bg-court-light transition-colors shadow-md flex items-center gap-2"
        >
          <Plus size={18} />
          Create Match
        </button>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 bg-gray-100 rounded-lg p-1">
        {[
          { id: 'upcoming', label: 'My Matches', count: myUpcoming.length },
          { id: 'open', label: 'Open Matches', count: openMatches.length },
          { id: 'all', label: 'All Upcoming', count: upcomingMatches.length },
        ].map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`flex-1 py-2 px-4 rounded-md text-sm font-medium transition-colors ${
              tab === t.id ? 'bg-white text-court-dark shadow-sm' : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            {t.label}
            <span className="ml-1.5 text-xs bg-gray-200 text-gray-600 px-1.5 py-0.5 rounded-full">
              {t.count}
            </span>
          </button>
        ))}
      </div>

      {/* Match List */}
      <div className="space-y-3">
        {(tab === 'upcoming' ? myUpcoming : tab === 'open' ? openMatches : upcomingMatches).map(
          (match) => {
            const p1 = getPlayerById(match.player1Id);
            const p2 = match.player2Id ? getPlayerById(match.player2Id) : null;
            const isOwner = match.player1Id === user.id;
            const isParticipant = match.player1Id === user.id || match.player2Id === user.id;

            return (
              <div
                key={match.id}
                className="bg-white rounded-xl border border-gray-200 shadow-sm hover:shadow-md transition-shadow overflow-hidden"
              >
                <div className="flex flex-col sm:flex-row">
                  {/* Date strip */}
                  <div className="sm:w-24 bg-gradient-to-b from-court-dark to-court-green text-white flex sm:flex-col items-center justify-center p-3 gap-2 sm:gap-0">
                    <span className="text-xs font-medium opacity-80">
                      {new Date(match.date + 'T00:00').toLocaleDateString('en-US', { weekday: 'short' })}
                    </span>
                    <span className="text-2xl font-bold">
                      {new Date(match.date + 'T00:00').getDate()}
                    </span>
                    <span className="text-xs opacity-80">
                      {new Date(match.date + 'T00:00').toLocaleDateString('en-US', { month: 'short' })}
                    </span>
                  </div>

                  {/* Match details */}
                  <div className="flex-1 p-4">
                    <div className="flex flex-wrap items-center gap-2 mb-2">
                      <span className="text-sm font-bold text-gray-800">{match.matchType}</span>
                      <span className="text-xs px-2 py-0.5 rounded-full bg-gray-100 text-gray-500">
                        Best of {match.sets}
                      </span>
                      <span className="text-xs px-2 py-0.5 rounded-full bg-gray-100 text-gray-500">
                        {match.surface}
                      </span>
                      {match.isOpen ? (
                        <span className="text-xs px-2 py-0.5 rounded-full bg-green-100 text-green-700 flex items-center gap-1">
                          <Globe size={10} /> Open
                        </span>
                      ) : (
                        <span className="text-xs px-2 py-0.5 rounded-full bg-gray-100 text-gray-500 flex items-center gap-1">
                          <Lock size={10} /> Private
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-4 mb-2">
                      <div className="flex items-center gap-2">
                        <img src={p1?.avatar} alt="" className="w-8 h-8 rounded-full" />
                        <span className="text-sm font-semibold text-gray-700">{p1?.name}</span>
                      </div>
                      <span className="text-gray-400 font-bold">vs</span>
                      {p2 ? (
                        <div className="flex items-center gap-2">
                          <img src={p2.avatar} alt="" className="w-8 h-8 rounded-full" />
                          <span className="text-sm font-semibold text-gray-700">{p2.name}</span>
                        </div>
                      ) : (
                        <span className="text-sm text-gray-400 italic flex items-center gap-1">
                          <UserPlus size={14} /> Waiting for opponent
                        </span>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-4 text-xs text-gray-500">
                      <span className="flex items-center gap-1">
                        <Clock size={12} /> {match.time}
                      </span>
                      <span className="flex items-center gap-1">
                        <MapPin size={12} /> {match.location}
                      </span>
                      {match.skillRange && (
                        <span className="flex items-center gap-1">
                          <Users size={12} /> NTRP {match.skillRange[0]} - {match.skillRange[1]}
                        </span>
                      )}
                    </div>
                    {match.notes && (
                      <p className="text-xs text-gray-400 mt-2 italic">{match.notes}</p>
                    )}
                  </div>

                  {/* Actions */}
                  <div className="flex sm:flex-col items-center justify-center gap-2 p-4 border-t sm:border-t-0 sm:border-l border-gray-100">
                    {match.isOpen && !isParticipant && (
                      <button
                        onClick={() => handleJoin(match.id)}
                        className="px-4 py-2 bg-court-green text-white text-sm font-semibold rounded-lg hover:bg-court-light transition-colors"
                      >
                        Join
                      </button>
                    )}
                    {isOwner && confirmCancel === match.id ? (
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => handleCancel(match.id)}
                          className="px-3 py-1.5 bg-red-500 text-white text-xs font-semibold rounded-lg"
                        >
                          Confirm
                        </button>
                        <button
                          onClick={() => setConfirmCancel(null)}
                          className="px-3 py-1.5 bg-gray-200 text-gray-600 text-xs font-semibold rounded-lg"
                        >
                          No
                        </button>
                      </div>
                    ) : isOwner ? (
                      <button
                        onClick={() => setConfirmCancel(match.id)}
                        className="p-2 text-gray-400 hover:text-red-500 transition-colors"
                        title="Cancel match"
                      >
                        <Trash2 size={18} />
                      </button>
                    ) : null}
                  </div>
                </div>
              </div>
            );
          }
        )}
        {(tab === 'upcoming' ? myUpcoming : tab === 'open' ? openMatches : upcomingMatches).length === 0 && (
          <div className="text-center py-12 text-gray-400">
            <Calendar size={48} className="mx-auto mb-4 opacity-50" />
            <p className="text-lg font-medium">No matches found</p>
            <p className="text-sm">
              {tab === 'upcoming' ? 'Create or join a match to get started!' : 'No open matches available right now'}
            </p>
          </div>
        )}
      </div>

      {/* Create Match Modal */}
      {showCreate && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto">
            <div className="bg-court-green p-4 text-white flex justify-between items-center sticky top-0">
              <h3 className="font-bold text-lg">Create a Match</h3>
              <button onClick={() => setShowCreate(false)} className="hover:text-ball-yellow">
                <X size={20} />
              </button>
            </div>
            <form onSubmit={handleCreate} className="p-5 space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-sm font-medium text-gray-700 block mb-1">Date</label>
                  <input
                    type="date"
                    value={form.date}
                    onChange={(e) => setForm({ ...form, date: e.target.value })}
                    required
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-court-green outline-none"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700 block mb-1">Time</label>
                  <input
                    type="time"
                    value={form.time}
                    onChange={(e) => setForm({ ...form, time: e.target.value })}
                    required
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-court-green outline-none"
                  />
                </div>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700 block mb-1">Location / Court</label>
                <div className="relative">
                  <MapPin size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                  <input
                    type="text"
                    value={form.location}
                    onChange={(e) => setForm({ ...form, location: e.target.value })}
                    required
                    placeholder="e.g. Salisbury City Park Courts"
                    className="w-full pl-9 pr-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-court-green outline-none"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-sm font-medium text-gray-700 block mb-1">Match Type</label>
                  <select
                    value={form.matchType}
                    onChange={(e) => setForm({ ...form, matchType: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-court-green outline-none bg-white"
                  >
                    {MATCH_TYPES.map((t) => (
                      <option key={t} value={t}>{t}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700 block mb-1">Surface</label>
                  <select
                    value={form.surface}
                    onChange={(e) => setForm({ ...form, surface: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-court-green outline-none bg-white"
                  >
                    {SURFACES.map((s) => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                </div>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700 block mb-1">Number of Sets</label>
                <div className="flex gap-2">
                  {[1, 3, 5].map((n) => (
                    <button
                      key={n}
                      type="button"
                      onClick={() => setForm({ ...form, sets: n })}
                      className={`flex-1 py-2 rounded-lg text-sm font-medium border transition-colors ${
                        form.sets === n
                          ? 'bg-court-green text-white border-court-green'
                          : 'bg-white text-gray-600 border-gray-300 hover:border-court-green'
                      }`}
                    >
                      {n} Set{n > 1 ? 's' : ''}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700 block mb-1">Match Visibility</label>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setForm({ ...form, isOpen: true })}
                    className={`flex-1 py-2 rounded-lg text-sm font-medium border transition-colors flex items-center justify-center gap-1.5 ${
                      form.isOpen
                        ? 'bg-court-green text-white border-court-green'
                        : 'bg-white text-gray-600 border-gray-300 hover:border-court-green'
                    }`}
                  >
                    <Globe size={14} /> Open
                  </button>
                  <button
                    type="button"
                    onClick={() => setForm({ ...form, isOpen: false })}
                    className={`flex-1 py-2 rounded-lg text-sm font-medium border transition-colors flex items-center justify-center gap-1.5 ${
                      !form.isOpen
                        ? 'bg-court-green text-white border-court-green'
                        : 'bg-white text-gray-600 border-gray-300 hover:border-court-green'
                    }`}
                  >
                    <Lock size={14} /> Private
                  </button>
                </div>
              </div>
              {form.isOpen && (
                <div>
                  <label className="text-sm font-medium text-gray-700 block mb-1">
                    Skill Range (NTRP {form.skillRange[0]} - {form.skillRange[1]})
                  </label>
                  <div className="flex items-center gap-3">
                    <input
                      type="range"
                      min="1"
                      max="7"
                      step="0.5"
                      value={form.skillRange[0]}
                      onChange={(e) =>
                        setForm({
                          ...form,
                          skillRange: [parseFloat(e.target.value), Math.max(parseFloat(e.target.value), form.skillRange[1])],
                        })
                      }
                      className="flex-1 accent-court-green"
                    />
                    <span className="text-xs text-gray-500">to</span>
                    <input
                      type="range"
                      min="1"
                      max="7"
                      step="0.5"
                      value={form.skillRange[1]}
                      onChange={(e) =>
                        setForm({
                          ...form,
                          skillRange: [Math.min(form.skillRange[0], parseFloat(e.target.value)), parseFloat(e.target.value)],
                        })
                      }
                      className="flex-1 accent-court-green"
                    />
                  </div>
                </div>
              )}
              <div>
                <label className="text-sm font-medium text-gray-700 block mb-1">Notes (optional)</label>
                <textarea
                  value={form.notes}
                  onChange={(e) => setForm({ ...form, notes: e.target.value })}
                  placeholder="Any additional details..."
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-court-green outline-none resize-none"
                  rows={2}
                />
              </div>
              <button
                type="submit"
                className="w-full py-2.5 bg-court-green text-white font-semibold rounded-lg hover:bg-court-light transition-colors shadow-md flex items-center justify-center gap-2"
              >
                <Plus size={16} />
                Create Match
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
