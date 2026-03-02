import React, { useState } from 'react';
import { useApp } from '../AppContext.jsx';
import {
  ClipboardList,
  Play,
  CheckCircle,
  Star,
  Plus,
  Minus,
  ChevronDown,
  Trophy,
  Calendar,
  Filter,
  ArrowUpDown,
  MessageSquare,
} from 'lucide-react';

export default function MatchScoring() {
  const { state, dispatch, getPlayerById } = useApp();
  const user = state.currentUser;
  const [tab, setTab] = useState('history');
  const [scoreMatch, setScoreMatch] = useState(null);
  const [liveScores, setLiveScores] = useState([]);
  const [matchNotes, setMatchNotes] = useState('');
  const [opponentRating, setOpponentRating] = useState(0);
  const [filterResult, setFilterResult] = useState('all');
  const [sortBy, setSortBy] = useState('date');

  const scheduledMatches = state.matches.filter(
    (m) =>
      m.status === 'scheduled' &&
      (m.player1Id === user.id || m.player2Id === user.id)
  );

  const completedMatches = state.matches
    .filter(
      (m) =>
        m.status === 'completed' &&
        (m.player1Id === user.id || m.player2Id === user.id)
    )
    .filter((m) => {
      if (filterResult === 'wins') return m.winnerId === user.id;
      if (filterResult === 'losses') return m.winnerId !== user.id;
      return true;
    })
    .sort((a, b) => {
      if (sortBy === 'date') return new Date(b.date) - new Date(a.date);
      return 0;
    });

  const startScoring = (match) => {
    const sets = [];
    for (let i = 0; i < match.sets; i++) {
      sets.push({ p1: 0, p2: 0, tiebreak: false });
    }
    setLiveScores(sets);
    setScoreMatch(match);
    setMatchNotes('');
    setOpponentRating(0);
  };

  const updateScore = (setIdx, player, delta) => {
    setLiveScores((prev) => {
      const newScores = [...prev];
      const s = { ...newScores[setIdx] };
      if (player === 'p1') s.p1 = Math.max(0, s.p1 + delta);
      else s.p2 = Math.max(0, s.p2 + delta);
      if (s.p1 === 7 && s.p2 === 6) s.tiebreak = true;
      if (s.p2 === 7 && s.p1 === 6) s.tiebreak = true;
      if (s.p1 === 6 && s.p2 === 7) s.tiebreak = true;
      if (s.p2 === 6 && s.p1 === 7) s.tiebreak = true;
      newScores[setIdx] = s;
      return newScores;
    });
  };

  const determineWinner = (scores, match) => {
    let p1Sets = 0;
    let p2Sets = 0;
    scores.forEach((s) => {
      if (s.p1 > s.p2) p1Sets++;
      else if (s.p2 > s.p1) p2Sets++;
    });
    const needed = Math.ceil(match.sets / 2);
    if (p1Sets >= needed) return match.player1Id;
    if (p2Sets >= needed) return match.player2Id;
    return p1Sets >= p2Sets ? match.player1Id : match.player2Id;
  };

  const submitScore = () => {
    if (!scoreMatch) return;
    const playedSets = liveScores.filter((s) => s.p1 > 0 || s.p2 > 0);
    if (playedSets.length === 0) return;
    const winnerId = determineWinner(playedSets, scoreMatch);
    const isP1 = scoreMatch.player1Id === user.id;
    dispatch({
      type: 'RECORD_SCORE',
      payload: {
        matchId: scoreMatch.id,
        scores: playedSets,
        winnerId,
        notes: matchNotes,
        p1Rating: isP1 ? undefined : opponentRating || undefined,
        p2Rating: isP1 ? opponentRating || undefined : undefined,
      },
    });
    setScoreMatch(null);
    setLiveScores([]);
    setMatchNotes('');
    setOpponentRating(0);
  };

  const p1 = scoreMatch ? getPlayerById(scoreMatch.player1Id) : null;
  const p2 = scoreMatch ? getPlayerById(scoreMatch.player2Id) : null;

  return (
    <div className="max-w-7xl mx-auto px-4 py-6 space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-800">Match Scoring</h2>
        <p className="text-gray-500 text-sm mt-1">Record scores and view match history</p>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 bg-gray-100 rounded-lg p-1">
        {[
          { id: 'score', label: 'Score a Match', count: scheduledMatches.length },
          { id: 'history', label: 'Match History', count: completedMatches.length },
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

      {tab === 'score' && !scoreMatch && (
        <div className="space-y-3">
          <p className="text-sm text-gray-600">Select a scheduled match to record the score:</p>
          {scheduledMatches.length > 0 ? (
            scheduledMatches.map((match) => {
              const opponent = getPlayerById(
                match.player1Id === user.id ? match.player2Id : match.player1Id
              );
              return (
                <div
                  key={match.id}
                  className="bg-white rounded-xl border border-gray-200 p-4 flex items-center gap-4 hover:shadow-md transition-shadow"
                >
                  <div className="flex-1">
                    <div className="flex items-center gap-3">
                      <img src={opponent?.avatar} alt="" className="w-10 h-10 rounded-full" />
                      <div>
                        <p className="font-semibold text-gray-800">vs {opponent?.name || 'TBD'}</p>
                        <p className="text-xs text-gray-500">
                          {match.date} at {match.time} — {match.location}
                        </p>
                      </div>
                    </div>
                  </div>
                  <span className="text-xs text-gray-400">{match.matchType} · {match.sets} sets</span>
                  <button
                    onClick={() => startScoring(match)}
                    className="px-4 py-2 bg-court-green text-white text-sm font-semibold rounded-lg hover:bg-court-light transition-colors flex items-center gap-1.5"
                  >
                    <Play size={14} /> Score
                  </button>
                </div>
              );
            })
          ) : (
            <div className="text-center py-12 text-gray-400">
              <ClipboardList size={48} className="mx-auto mb-4 opacity-50" />
              <p className="text-lg font-medium">No scheduled matches</p>
              <p className="text-sm">Schedule a match first to record scores</p>
            </div>
          )}
        </div>
      )}

      {/* Live Scoring Interface */}
      {tab === 'score' && scoreMatch && (
        <div className="bg-white rounded-2xl border border-gray-200 shadow-lg overflow-hidden">
          <div className="bg-gradient-to-r from-court-dark to-court-green p-4 text-white">
            <div className="flex items-center justify-between">
              <h3 className="font-bold">Live Scoring</h3>
              <span className="text-xs bg-white/20 px-2 py-1 rounded-full">
                {scoreMatch.matchType} · Best of {scoreMatch.sets}
              </span>
            </div>
          </div>

          <div className="p-5 space-y-6">
            {/* Player Headers */}
            <div className="grid grid-cols-[1fr,auto,1fr] gap-4 items-center">
              <div className="flex items-center gap-2">
                <img src={p1?.avatar} alt="" className="w-10 h-10 rounded-full" />
                <div>
                  <p className="font-semibold text-gray-800 text-sm">{p1?.name}</p>
                  <p className="text-xs text-gray-400">NTRP {p1?.skillLevel}</p>
                </div>
              </div>
              <span className="text-gray-300 font-bold text-lg">VS</span>
              <div className="flex items-center gap-2 justify-end">
                <div className="text-right">
                  <p className="font-semibold text-gray-800 text-sm">{p2?.name}</p>
                  <p className="text-xs text-gray-400">NTRP {p2?.skillLevel}</p>
                </div>
                <img src={p2?.avatar} alt="" className="w-10 h-10 rounded-full" />
              </div>
            </div>

            {/* Score Entry */}
            <div className="space-y-3">
              {liveScores.map((set, idx) => (
                <div key={idx} className="bg-gray-50 rounded-xl p-4">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-semibold text-gray-600">Set {idx + 1}</span>
                    {set.tiebreak && (
                      <span className="text-xs bg-yellow-100 text-yellow-700 px-2 py-0.5 rounded-full">
                        Tiebreak
                      </span>
                    )}
                  </div>
                  <div className="grid grid-cols-[1fr,auto,1fr] gap-4 items-center">
                    <div className="flex items-center gap-2 justify-center">
                      <button
                        onClick={() => updateScore(idx, 'p1', -1)}
                        className="w-8 h-8 rounded-full bg-white border border-gray-300 flex items-center justify-center hover:bg-gray-100 transition-colors"
                      >
                        <Minus size={14} />
                      </button>
                      <span className="text-3xl font-bold text-gray-800 w-12 text-center">
                        {set.p1}
                      </span>
                      <button
                        onClick={() => updateScore(idx, 'p1', 1)}
                        className="w-8 h-8 rounded-full bg-court-green text-white flex items-center justify-center hover:bg-court-light transition-colors"
                      >
                        <Plus size={14} />
                      </button>
                    </div>
                    <span className="text-gray-300 font-bold">-</span>
                    <div className="flex items-center gap-2 justify-center">
                      <button
                        onClick={() => updateScore(idx, 'p2', -1)}
                        className="w-8 h-8 rounded-full bg-white border border-gray-300 flex items-center justify-center hover:bg-gray-100 transition-colors"
                      >
                        <Minus size={14} />
                      </button>
                      <span className="text-3xl font-bold text-gray-800 w-12 text-center">
                        {set.p2}
                      </span>
                      <button
                        onClick={() => updateScore(idx, 'p2', 1)}
                        className="w-8 h-8 rounded-full bg-court-green text-white flex items-center justify-center hover:bg-court-light transition-colors"
                      >
                        <Plus size={14} />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Notes & Rating */}
            <div>
              <label className="text-sm font-medium text-gray-700 block mb-1">
                <MessageSquare size={14} className="inline mr-1" />
                Match Notes
              </label>
              <textarea
                value={matchNotes}
                onChange={(e) => setMatchNotes(e.target.value)}
                placeholder="How did the match go?"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-court-green outline-none resize-none"
                rows={2}
              />
            </div>

            <div>
              <label className="text-sm font-medium text-gray-700 block mb-2">
                Rate your opponent (sportsmanship)
              </label>
              <div className="flex gap-1">
                {[1, 2, 3, 4, 5].map((s) => (
                  <button
                    key={s}
                    onClick={() => setOpponentRating(s)}
                    className="transition-transform hover:scale-110"
                  >
                    <Star
                      size={28}
                      className={`${
                        s <= opponentRating ? 'text-yellow-400 fill-yellow-400' : 'text-gray-300'
                      }`}
                    />
                  </button>
                ))}
              </div>
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => {
                  setScoreMatch(null);
                  setLiveScores([]);
                }}
                className="flex-1 py-2.5 border border-gray-300 text-gray-600 font-semibold rounded-lg hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={submitScore}
                className="flex-1 py-2.5 bg-court-green text-white font-semibold rounded-lg hover:bg-court-light transition-colors flex items-center justify-center gap-2"
              >
                <CheckCircle size={16} />
                Submit Score
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Match History */}
      {tab === 'history' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex gap-1 bg-gray-100 rounded-lg p-0.5">
              {['all', 'wins', 'losses'].map((f) => (
                <button
                  key={f}
                  onClick={() => setFilterResult(f)}
                  className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors capitalize ${
                    filterResult === f ? 'bg-white text-court-dark shadow-sm' : 'text-gray-500'
                  }`}
                >
                  {f}
                </button>
              ))}
            </div>
          </div>

          {completedMatches.length > 0 ? (
            <div className="space-y-2">
              {completedMatches.map((match) => {
                const opponentId =
                  match.player1Id === user.id ? match.player2Id : match.player1Id;
                const opponent = getPlayerById(opponentId);
                const won = match.winnerId === user.id;
                return (
                  <div
                    key={match.id}
                    className="bg-white rounded-xl border border-gray-200 p-4 hover:shadow-md transition-shadow"
                  >
                    <div className="flex items-center gap-4">
                      <span
                        className={`w-10 h-10 rounded-xl flex items-center justify-center text-sm font-bold text-white shrink-0 ${
                          won ? 'bg-win' : 'bg-loss'
                        }`}
                      >
                        {won ? 'W' : 'L'}
                      </span>
                      <div className="flex items-center gap-2 flex-1 min-w-0">
                        <img src={opponent?.avatar} alt="" className="w-8 h-8 rounded-full shrink-0" />
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-gray-800 truncate">
                            vs {opponent?.name || 'Unknown'}
                          </p>
                          <p className="text-xs text-gray-400 truncate">
                            {match.date} — {match.location}
                          </p>
                        </div>
                      </div>
                      <div className="text-right shrink-0">
                        <div className="flex items-center gap-2">
                          {match.scores.map((s, i) => (
                            <span
                              key={i}
                              className={`text-sm font-bold px-2 py-0.5 rounded ${
                                (match.player1Id === user.id ? s.p1 > s.p2 : s.p2 > s.p1)
                                  ? 'bg-green-50 text-win'
                                  : 'bg-red-50 text-loss'
                              }`}
                            >
                              {match.player1Id === user.id ? `${s.p1}-${s.p2}` : `${s.p2}-${s.p1}`}
                              {s.tiebreak && <sup className="text-[8px] ml-0.5">TB</sup>}
                            </span>
                          ))}
                        </div>
                        <div className="flex items-center gap-2 mt-1 justify-end text-xs text-gray-400">
                          <span>{match.matchType}</span>
                          <span>·</span>
                          <span>{match.surface}</span>
                        </div>
                      </div>
                    </div>
                    {match.notes && (
                      <p className="text-xs text-gray-500 mt-2 pl-14 italic">
                        &quot;{match.notes}&quot;
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="text-center py-12 text-gray-400">
              <Trophy size={48} className="mx-auto mb-4 opacity-50" />
              <p className="text-lg font-medium">No matches in history</p>
              <p className="text-sm">Complete your first match to see it here</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
