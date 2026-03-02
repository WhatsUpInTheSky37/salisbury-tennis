import React, { useState } from 'react';
import { useApp } from '../AppContext.jsx';
import {
  Search,
  MapPin,
  Star,
  Swords,
  Filter,
  X,
  Send,
  ChevronDown,
  Clock,
  Trophy,
} from 'lucide-react';

const SKILL_LABELS = ['Beginner', 'Intermediate', 'Advanced', 'Expert'];
const PLAY_STYLES = ['Singles', 'Doubles', 'Mixed Doubles'];
const TIME_SLOTS = ['morning', 'afternoon', 'evening'];
const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

export default function FindPlayers() {
  const { state, dispatch, getPlayerRecord, getStreak } = useApp();
  const [searchText, setSearchText] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const [skillFilter, setSkillFilter] = useState([]);
  const [styleFilter, setStyleFilter] = useState('');
  const [locationFilter, setLocationFilter] = useState('');
  const [challengePlayer, setChallengePlayer] = useState(null);
  const [challengeMsg, setChallengeMsg] = useState('');
  const [challengeDate, setChallengeDate] = useState('');
  const [challengeTime, setChallengeTime] = useState('');
  const [challengeLocation, setChallengeLocation] = useState('');
  const [challengeSent, setChallengeSent] = useState(null);

  const filteredPlayers = state.players.filter((p) => {
    if (p.id === state.currentUser?.id) return false;
    if (searchText && !p.name.toLowerCase().includes(searchText.toLowerCase()) && !p.username.toLowerCase().includes(searchText.toLowerCase())) return false;
    if (locationFilter && !p.location.toLowerCase().includes(locationFilter.toLowerCase())) return false;
    if (skillFilter.length > 0 && !skillFilter.includes(p.skillLabel)) return false;
    if (styleFilter && !p.playStyle.includes(styleFilter)) return false;
    return true;
  });

  const sendChallenge = () => {
    if (!challengePlayer || !challengeDate || !challengeTime) return;
    dispatch({
      type: 'SEND_CHALLENGE',
      payload: {
        fromId: state.currentUser.id,
        toId: challengePlayer.id,
        message: challengeMsg || `Hey ${challengePlayer.name.split(' ')[0]}! Want to play?`,
        date: challengeDate,
        time: challengeTime,
        location: challengeLocation || 'TBD',
      },
    });
    setChallengeSent(challengePlayer.id);
    setChallengePlayer(null);
    setChallengeMsg('');
    setChallengeDate('');
    setChallengeTime('');
    setChallengeLocation('');
    setTimeout(() => setChallengeSent(null), 3000);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-6 space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-800">Find Players</h2>
        <p className="text-gray-500 text-sm mt-1">Discover opponents and practice partners near you</p>
      </div>

      {/* Search & Filter Bar */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
            placeholder="Search by name or username..."
            className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-court-green focus:border-transparent outline-none"
          />
        </div>
        <div className="relative flex-1 sm:max-w-[200px]">
          <MapPin size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            value={locationFilter}
            onChange={(e) => setLocationFilter(e.target.value)}
            placeholder="Filter by location..."
            className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-court-green focus:border-transparent outline-none"
          />
        </div>
        <button
          onClick={() => setShowFilters(!showFilters)}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-lg border font-medium text-sm transition-colors ${
            showFilters ? 'bg-court-green text-white border-court-green' : 'bg-white text-gray-600 border-gray-300 hover:bg-gray-50'
          }`}
        >
          <Filter size={16} />
          Filters
          <ChevronDown size={14} className={`transition-transform ${showFilters ? 'rotate-180' : ''}`} />
        </button>
      </div>

      {/* Expanded Filters */}
      {showFilters && (
        <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-sm space-y-4">
          <div>
            <label className="text-sm font-medium text-gray-700 mb-2 block">Skill Level</label>
            <div className="flex flex-wrap gap-2">
              {SKILL_LABELS.map((s) => (
                <button
                  key={s}
                  onClick={() =>
                    setSkillFilter((prev) =>
                      prev.includes(s) ? prev.filter((x) => x !== s) : [...prev, s]
                    )
                  }
                  className={`px-3 py-1.5 rounded-full text-sm font-medium border transition-colors ${
                    skillFilter.includes(s)
                      ? 'bg-court-green text-white border-court-green'
                      : 'bg-white text-gray-600 border-gray-300 hover:border-court-green'
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
          <div>
            <label className="text-sm font-medium text-gray-700 mb-2 block">Play Style</label>
            <div className="flex flex-wrap gap-2">
              {PLAY_STYLES.map((s) => (
                <button
                  key={s}
                  onClick={() => setStyleFilter(styleFilter === s ? '' : s)}
                  className={`px-3 py-1.5 rounded-full text-sm font-medium border transition-colors ${
                    styleFilter === s
                      ? 'bg-court-green text-white border-court-green'
                      : 'bg-white text-gray-600 border-gray-300 hover:border-court-green'
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
          <button
            onClick={() => {
              setSkillFilter([]);
              setStyleFilter('');
              setLocationFilter('');
              setSearchText('');
            }}
            className="text-sm text-red-500 hover:text-red-700 font-medium"
          >
            Clear all filters
          </button>
        </div>
      )}

      {/* Player Count */}
      <p className="text-sm text-gray-500">
        Showing {filteredPlayers.length} player{filteredPlayers.length !== 1 ? 's' : ''}
      </p>

      {/* Player Grid */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredPlayers.map((player) => {
          const record = getPlayerRecord(player.id);
          const streak = getStreak(player.id);
          return (
            <PlayerCard
              key={player.id}
              player={player}
              record={record}
              streak={streak}
              onChallenge={() => setChallengePlayer(player)}
              challengeSent={challengeSent === player.id}
            />
          );
        })}
      </div>

      {filteredPlayers.length === 0 && (
        <div className="text-center py-12 text-gray-400">
          <Search size={48} className="mx-auto mb-4 opacity-50" />
          <p className="text-lg font-medium">No players found</p>
          <p className="text-sm">Try adjusting your filters</p>
        </div>
      )}

      {/* Challenge Modal */}
      {challengePlayer && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full overflow-hidden">
            <div className="bg-court-green p-4 text-white flex justify-between items-center">
              <h3 className="font-bold text-lg">Challenge {challengePlayer.name}</h3>
              <button onClick={() => setChallengePlayer(null)} className="hover:text-ball-yellow">
                <X size={20} />
              </button>
            </div>
            <div className="p-5 space-y-4">
              <div className="flex items-center gap-3 bg-gray-50 rounded-lg p-3">
                <img src={challengePlayer.avatar} alt="" className="w-12 h-12 rounded-full" />
                <div>
                  <p className="font-semibold text-gray-800">{challengePlayer.name}</p>
                  <p className="text-sm text-gray-500">{challengePlayer.skillLabel} — NTRP {challengePlayer.skillLevel}</p>
                </div>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700 block mb-1">Message</label>
                <textarea
                  value={challengeMsg}
                  onChange={(e) => setChallengeMsg(e.target.value)}
                  placeholder={`Hey ${challengePlayer.name.split(' ')[0]}! Want to play?`}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-court-green outline-none resize-none"
                  rows={2}
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-sm font-medium text-gray-700 block mb-1">Date</label>
                  <input
                    type="date"
                    value={challengeDate}
                    onChange={(e) => setChallengeDate(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-court-green outline-none"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700 block mb-1">Time</label>
                  <input
                    type="time"
                    value={challengeTime}
                    onChange={(e) => setChallengeTime(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-court-green outline-none"
                  />
                </div>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700 block mb-1">Location</label>
                <input
                  type="text"
                  value={challengeLocation}
                  onChange={(e) => setChallengeLocation(e.target.value)}
                  placeholder="e.g. Salisbury City Park Courts"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-court-green outline-none"
                />
              </div>
              <button
                onClick={sendChallenge}
                disabled={!challengeDate || !challengeTime}
                className="w-full py-2.5 bg-court-green text-white font-semibold rounded-lg hover:bg-court-light transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                <Send size={16} />
                Send Challenge
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function PlayerCard({ player, record, streak, onChallenge, challengeSent }) {
  const winPct = record.total > 0 ? ((record.wins / record.total) * 100).toFixed(0) : 0;
  return (
    <div className="bg-white rounded-xl border border-gray-200 shadow-sm hover:shadow-md transition-shadow overflow-hidden">
      <div className="bg-gradient-to-r from-court-dark to-court-green h-16 relative">
        <div className="absolute -bottom-6 left-4">
          <img
            src={player.avatar}
            alt={player.name}
            className="w-14 h-14 rounded-full border-3 border-white shadow-md bg-white"
          />
        </div>
      </div>
      <div className="pt-8 px-4 pb-4">
        <div className="flex justify-between items-start mb-2">
          <div>
            <h4 className="font-bold text-gray-800">{player.name}</h4>
            <p className="text-xs text-gray-400">@{player.username}</p>
          </div>
          <span className="px-2 py-0.5 bg-court-line text-court-dark text-xs font-semibold rounded-full">
            NTRP {player.skillLevel}
          </span>
        </div>
        <div className="flex items-center gap-1.5 text-xs text-gray-500 mb-3">
          <MapPin size={12} />
          {player.location || 'Unknown'}
        </div>
        <div className="flex gap-3 mb-3 text-xs">
          <div className="flex items-center gap-1">
            <Trophy size={12} className="text-yellow-500" />
            <span className="font-semibold">{record.wins}W-{record.losses}L</span>
            <span className="text-gray-400">({winPct}%)</span>
          </div>
          {streak.count > 0 && (
            <div className="flex items-center gap-1">
              <span className={`font-semibold ${streak.type === 'W' ? 'text-win' : 'text-loss'}`}>
                {streak.count}{streak.type === 'W' ? 'W' : 'L'} streak
              </span>
            </div>
          )}
        </div>
        <div className="flex flex-wrap gap-1.5 mb-3">
          {player.playStyle.map((s) => (
            <span key={s} className="px-2 py-0.5 bg-blue-50 text-blue-600 text-[10px] font-medium rounded-full">
              {s}
            </span>
          ))}
          <span className="px-2 py-0.5 bg-gray-100 text-gray-500 text-[10px] font-medium rounded-full">
            {player.hand} hand
          </span>
          <span className="px-2 py-0.5 bg-gray-100 text-gray-500 text-[10px] font-medium rounded-full">
            {player.surface}
          </span>
        </div>
        <div className="flex items-center gap-1.5 text-xs text-gray-400 mb-3">
          <Clock size={12} />
          {player.availability.times.join(', ')} — {player.availability.days.slice(0, 3).join(', ')}
          {player.availability.days.length > 3 && `+${player.availability.days.length - 3}`}
        </div>
        {player.sportsmanshipRating > 0 && (
          <div className="flex items-center gap-1 mb-3">
            {[1, 2, 3, 4, 5].map((s) => (
              <Star
                key={s}
                size={12}
                className={s <= Math.round(player.sportsmanshipRating) ? 'text-yellow-400 fill-yellow-400' : 'text-gray-300'}
              />
            ))}
            <span className="text-xs text-gray-500 ml-1">{player.sportsmanshipRating.toFixed(1)}</span>
          </div>
        )}
        <button
          onClick={onChallenge}
          disabled={challengeSent}
          className={`w-full py-2 rounded-lg font-semibold text-sm transition-colors flex items-center justify-center gap-2 ${
            challengeSent
              ? 'bg-green-100 text-green-700 cursor-default'
              : 'bg-court-green text-white hover:bg-court-light'
          }`}
        >
          <Swords size={16} />
          {challengeSent ? 'Challenge Sent!' : 'Challenge'}
        </button>
      </div>
    </div>
  );
}
