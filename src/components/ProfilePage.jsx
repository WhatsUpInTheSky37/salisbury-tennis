import React, { useState } from 'react';
import { useApp } from '../AppContext.jsx';
import {
  User,
  MapPin,
  Edit3,
  Save,
  X,
  Star,
  Calendar,
  Trophy,
  Hand,
  Layers,
} from 'lucide-react';

const SKILL_LEVELS = [
  { value: 1.0, label: 'Beginner (1.0)' },
  { value: 1.5, label: '1.5' },
  { value: 2.0, label: 'Beginner (2.0)' },
  { value: 2.5, label: '2.5' },
  { value: 3.0, label: 'Intermediate (3.0)' },
  { value: 3.5, label: '3.5' },
  { value: 4.0, label: 'Advanced (4.0)' },
  { value: 4.5, label: '4.5' },
  { value: 5.0, label: 'Expert (5.0)' },
  { value: 5.5, label: '5.5' },
  { value: 6.0, label: 'Pro (6.0)' },
  { value: 6.5, label: '6.5' },
  { value: 7.0, label: 'World Class (7.0)' },
];
const PLAY_STYLES = ['Singles', 'Doubles', 'Mixed Doubles'];
const SURFACES = ['Hard', 'Clay', 'Grass', 'Indoor'];
const TIME_SLOTS = ['morning', 'afternoon', 'evening'];
const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

export default function ProfilePage() {
  const { state, dispatch, getPlayerRecord, getStreak } = useApp();
  const user = state.currentUser;
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({ ...user });
  const record = getPlayerRecord(user.id);
  const streak = getStreak(user.id);
  const winPct = record.total > 0 ? ((record.wins / record.total) * 100).toFixed(0) : 0;

  const handleSave = () => {
    const skillLabel =
      form.skillLevel <= 2.0
        ? 'Beginner'
        : form.skillLevel <= 3.5
        ? 'Intermediate'
        : form.skillLevel <= 4.5
        ? 'Advanced'
        : 'Expert';
    dispatch({
      type: 'UPDATE_PROFILE',
      payload: { ...form, skillLabel },
    });
    setEditing(false);
  };

  const toggleArrayItem = (arr, item) =>
    arr.includes(item) ? arr.filter((x) => x !== item) : [...arr, item];

  if (editing) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-6 space-y-6">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-bold text-gray-800">Edit Profile</h2>
          <button
            onClick={() => {
              setForm({ ...user });
              setEditing(false);
            }}
            className="p-2 text-gray-400 hover:text-gray-600"
          >
            <X size={24} />
          </button>
        </div>

        <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6 space-y-5">
          <div className="flex items-center gap-4">
            <img src={form.avatar} alt="" className="w-20 h-20 rounded-full border-2 border-gray-200" />
            <div className="flex-1">
              <label className="text-sm font-medium text-gray-700 block mb-1">Name</label>
              <input
                type="text"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-court-green outline-none"
              />
            </div>
          </div>

          <div>
            <label className="text-sm font-medium text-gray-700 block mb-1">Location</label>
            <div className="relative">
              <MapPin size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                value={form.location}
                onChange={(e) => setForm({ ...form, location: e.target.value })}
                placeholder="City, State"
                className="w-full pl-9 pr-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-court-green outline-none"
              />
            </div>
          </div>

          <div>
            <label className="text-sm font-medium text-gray-700 block mb-1">
              Skill Level (NTRP {form.skillLevel})
            </label>
            <select
              value={form.skillLevel}
              onChange={(e) => setForm({ ...form, skillLevel: parseFloat(e.target.value) })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-court-green outline-none bg-white"
            >
              {SKILL_LEVELS.map((s) => (
                <option key={s.value} value={s.value}>
                  {s.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="text-sm font-medium text-gray-700 block mb-2">Play Style</label>
            <div className="flex flex-wrap gap-2">
              {PLAY_STYLES.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() =>
                    setForm({ ...form, playStyle: toggleArrayItem(form.playStyle, s) })
                  }
                  className={`px-3 py-1.5 rounded-full text-sm font-medium border transition-colors ${
                    form.playStyle.includes(s)
                      ? 'bg-court-green text-white border-court-green'
                      : 'bg-white text-gray-600 border-gray-300'
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-medium text-gray-700 block mb-1">Playing Hand</label>
              <div className="flex gap-2">
                {['Left', 'Right'].map((h) => (
                  <button
                    key={h}
                    type="button"
                    onClick={() => setForm({ ...form, hand: h })}
                    className={`flex-1 py-2 rounded-lg text-sm font-medium border transition-colors ${
                      form.hand === h
                        ? 'bg-court-green text-white border-court-green'
                        : 'bg-white text-gray-600 border-gray-300'
                    }`}
                  >
                    {h}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700 block mb-1">Preferred Surface</label>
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
            <label className="text-sm font-medium text-gray-700 block mb-2">Availability — Times</label>
            <div className="flex flex-wrap gap-2">
              {TIME_SLOTS.map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() =>
                    setForm({
                      ...form,
                      availability: {
                        ...form.availability,
                        times: toggleArrayItem(form.availability.times, t),
                      },
                    })
                  }
                  className={`px-3 py-1.5 rounded-full text-sm font-medium border transition-colors capitalize ${
                    form.availability.times.includes(t)
                      ? 'bg-court-green text-white border-court-green'
                      : 'bg-white text-gray-600 border-gray-300'
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="text-sm font-medium text-gray-700 block mb-2">Availability — Days</label>
            <div className="flex flex-wrap gap-2">
              {DAYS.map((d) => (
                <button
                  key={d}
                  type="button"
                  onClick={() =>
                    setForm({
                      ...form,
                      availability: {
                        ...form.availability,
                        days: toggleArrayItem(form.availability.days, d),
                      },
                    })
                  }
                  className={`px-3 py-1.5 rounded-full text-sm font-medium border transition-colors ${
                    form.availability.days.includes(d)
                      ? 'bg-court-green text-white border-court-green'
                      : 'bg-white text-gray-600 border-gray-300'
                  }`}
                >
                  {d}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="text-sm font-medium text-gray-700 block mb-1">Bio</label>
            <textarea
              value={form.bio}
              onChange={(e) => setForm({ ...form, bio: e.target.value })}
              rows={3}
              placeholder="Tell other players about yourself..."
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-court-green outline-none resize-none"
            />
          </div>

          <button
            onClick={handleSave}
            className="w-full py-2.5 bg-court-green text-white font-semibold rounded-lg hover:bg-court-light transition-colors flex items-center justify-center gap-2"
          >
            <Save size={16} />
            Save Profile
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-6 space-y-6">
      {/* Profile Header */}
      <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
        <div className="bg-gradient-to-r from-court-dark to-court-green h-28 relative" />
        <div className="px-6 pb-6">
          <div className="flex flex-col sm:flex-row items-start sm:items-end gap-4 -mt-10">
            <img
              src={user.avatar}
              alt=""
              className="w-24 h-24 rounded-full border-4 border-white shadow-lg bg-white"
            />
            <div className="flex-1">
              <h2 className="text-2xl font-bold text-gray-800">{user.name}</h2>
              <p className="text-sm text-gray-500">@{user.username}</p>
            </div>
            <button
              onClick={() => {
                setForm({ ...user });
                setEditing(true);
              }}
              className="px-4 py-2 bg-court-green text-white text-sm font-semibold rounded-lg hover:bg-court-light transition-colors flex items-center gap-1.5"
            >
              <Edit3 size={14} />
              Edit Profile
            </button>
          </div>
        </div>
      </div>

      {/* Stats Row */}
      <div className="grid grid-cols-3 gap-4">
        <div className="bg-white rounded-xl border border-gray-200 p-4 text-center shadow-sm">
          <p className="text-2xl font-bold text-gray-800">{record.wins}-{record.losses}</p>
          <p className="text-xs text-gray-500">Record ({winPct}%)</p>
        </div>
        <div className="bg-white rounded-xl border border-gray-200 p-4 text-center shadow-sm">
          <p className="text-2xl font-bold text-gray-800">
            {streak.count > 0 ? `${streak.count}${streak.type}` : '—'}
          </p>
          <p className="text-xs text-gray-500">Streak</p>
        </div>
        <div className="bg-white rounded-xl border border-gray-200 p-4 text-center shadow-sm">
          <p className="text-2xl font-bold text-gray-800">{user.skillLevel}</p>
          <p className="text-xs text-gray-500">NTRP Rating</p>
        </div>
      </div>

      {/* Profile Details */}
      <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-sm space-y-4">
        {user.bio && (
          <div>
            <h4 className="text-sm font-semibold text-gray-700 mb-1">About</h4>
            <p className="text-sm text-gray-600">{user.bio}</p>
          </div>
        )}
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div className="flex items-center gap-2 text-gray-600">
            <MapPin size={16} className="text-gray-400" />
            {user.location || 'No location set'}
          </div>
          <div className="flex items-center gap-2 text-gray-600">
            <Calendar size={16} className="text-gray-400" />
            Joined {user.joinDate}
          </div>
          <div className="flex items-center gap-2 text-gray-600">
            <Hand size={16} className="text-gray-400" />
            {user.hand}-handed
          </div>
          <div className="flex items-center gap-2 text-gray-600">
            <Layers size={16} className="text-gray-400" />
            {user.surface} courts
          </div>
        </div>
        <div>
          <h4 className="text-sm font-semibold text-gray-700 mb-2">Play Style</h4>
          <div className="flex flex-wrap gap-2">
            {user.playStyle.map((s) => (
              <span
                key={s}
                className="px-3 py-1 bg-court-line text-court-dark text-xs font-semibold rounded-full"
              >
                {s}
              </span>
            ))}
          </div>
        </div>
        <div>
          <h4 className="text-sm font-semibold text-gray-700 mb-2">Availability</h4>
          <div className="flex flex-wrap gap-2">
            {user.availability.times.map((t) => (
              <span
                key={t}
                className="px-3 py-1 bg-blue-50 text-blue-600 text-xs font-medium rounded-full capitalize"
              >
                {t}
              </span>
            ))}
            {user.availability.days.map((d) => (
              <span
                key={d}
                className="px-2.5 py-1 bg-gray-100 text-gray-600 text-xs font-medium rounded-full"
              >
                {d}
              </span>
            ))}
          </div>
        </div>
        {user.sportsmanshipRating > 0 && (
          <div>
            <h4 className="text-sm font-semibold text-gray-700 mb-1">Sportsmanship</h4>
            <div className="flex items-center gap-1">
              {[1, 2, 3, 4, 5].map((s) => (
                <Star
                  key={s}
                  size={18}
                  className={
                    s <= Math.round(user.sportsmanshipRating)
                      ? 'text-yellow-400 fill-yellow-400'
                      : 'text-gray-300'
                  }
                />
              ))}
              <span className="text-sm text-gray-500 ml-2">
                {user.sportsmanshipRating.toFixed(1)} ({user.ratingCount} reviews)
              </span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
