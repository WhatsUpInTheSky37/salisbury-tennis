import React, { createContext, useContext, useReducer, useCallback } from 'react';
import { seedPlayers, seedMatches, seedUpcomingMatches, seedMatchRequests } from './seedData.js';

const AppContext = createContext();

const initialState = {
  currentUser: null,
  players: seedPlayers,
  matches: [...seedMatches, ...seedUpcomingMatches],
  matchRequests: seedMatchRequests,
  notifications: [],
};

function appReducer(state, action) {
  switch (action.type) {
    case 'LOGIN': {
      const user = state.players.find(
        (p) => (p.email === action.payload.email || p.username === action.payload.email) && p.password === action.payload.password
      );
      if (user) {
        return { ...state, currentUser: user };
      }
      return state;
    }
    case 'LOGOUT':
      return { ...state, currentUser: null };
    case 'REGISTER': {
      const newPlayer = {
        id: `player-${Date.now()}`,
        username: action.payload.username,
        email: action.payload.email,
        password: action.payload.password,
        name: action.payload.name || action.payload.username,
        location: '',
        avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${action.payload.username}`,
        skillLevel: 3.0,
        skillLabel: 'Intermediate',
        playStyle: ['Singles'],
        availability: { times: [], days: [] },
        hand: 'Right',
        surface: 'Hard',
        bio: '',
        sportsmanshipRating: 0,
        ratingCount: 0,
        joinDate: new Date().toISOString().split('T')[0],
      };
      return {
        ...state,
        players: [...state.players, newPlayer],
        currentUser: newPlayer,
      };
    }
    case 'UPDATE_PROFILE':
      return {
        ...state,
        currentUser: { ...state.currentUser, ...action.payload },
        players: state.players.map((p) =>
          p.id === state.currentUser.id ? { ...p, ...action.payload } : p
        ),
      };
    case 'CREATE_MATCH': {
      const newMatch = {
        id: `match-${Date.now()}`,
        ...action.payload,
        scores: [],
        winnerId: null,
      };
      return { ...state, matches: [...state.matches, newMatch] };
    }
    case 'JOIN_MATCH':
      return {
        ...state,
        matches: state.matches.map((m) =>
          m.id === action.payload.matchId
            ? { ...m, player2Id: action.payload.playerId, status: 'scheduled', isOpen: false }
            : m
        ),
      };
    case 'CANCEL_MATCH':
      return {
        ...state,
        matches: state.matches.map((m) =>
          m.id === action.payload ? { ...m, status: 'cancelled' } : m
        ),
      };
    case 'RECORD_SCORE':
      return {
        ...state,
        matches: state.matches.map((m) =>
          m.id === action.payload.matchId
            ? {
                ...m,
                scores: action.payload.scores,
                winnerId: action.payload.winnerId,
                status: 'completed',
                notes: action.payload.notes || m.notes,
                p1Rating: action.payload.p1Rating,
                p2Rating: action.payload.p2Rating,
              }
            : m
        ),
      };
    case 'SEND_CHALLENGE': {
      const newRequest = {
        id: `req-${Date.now()}`,
        ...action.payload,
        status: 'pending',
        createdAt: new Date().toISOString().split('T')[0],
      };
      return { ...state, matchRequests: [...state.matchRequests, newRequest] };
    }
    case 'RESPOND_CHALLENGE':
      return {
        ...state,
        matchRequests: state.matchRequests.map((r) =>
          r.id === action.payload.requestId ? { ...r, status: action.payload.status } : r
        ),
      };
    case 'ADD_NOTIFICATION':
      return {
        ...state,
        notifications: [
          { id: Date.now(), ...action.payload, read: false },
          ...state.notifications,
        ],
      };
    case 'MARK_NOTIFICATION_READ':
      return {
        ...state,
        notifications: state.notifications.map((n) =>
          n.id === action.payload ? { ...n, read: true } : n
        ),
      };
    default:
      return state;
  }
}

export function AppProvider({ children }) {
  const [state, dispatch] = useReducer(appReducer, initialState);

  const getPlayerById = useCallback(
    (id) => state.players.find((p) => p.id === id),
    [state.players]
  );

  const getPlayerMatches = useCallback(
    (playerId) =>
      state.matches.filter(
        (m) => m.player1Id === playerId || m.player2Id === playerId
      ),
    [state.matches]
  );

  const getPlayerRecord = useCallback(
    (playerId) => {
      const completed = state.matches.filter(
        (m) =>
          m.status === 'completed' &&
          (m.player1Id === playerId || m.player2Id === playerId)
      );
      const wins = completed.filter((m) => m.winnerId === playerId).length;
      const losses = completed.length - wins;
      return { wins, losses, total: completed.length };
    },
    [state.matches]
  );

  const getPlayerRecordBySurface = useCallback(
    (playerId) => {
      const completed = state.matches.filter(
        (m) =>
          m.status === 'completed' &&
          (m.player1Id === playerId || m.player2Id === playerId)
      );
      const bySurface = {};
      completed.forEach((m) => {
        const surface = m.surface || 'Unknown';
        if (!bySurface[surface]) bySurface[surface] = { wins: 0, losses: 0 };
        if (m.winnerId === playerId) bySurface[surface].wins++;
        else bySurface[surface].losses++;
      });
      return bySurface;
    },
    [state.matches]
  );

  const getPlayerRecordByType = useCallback(
    (playerId) => {
      const completed = state.matches.filter(
        (m) =>
          m.status === 'completed' &&
          (m.player1Id === playerId || m.player2Id === playerId)
      );
      const byType = {};
      completed.forEach((m) => {
        const type = m.matchType || 'Unknown';
        if (!byType[type]) byType[type] = { wins: 0, losses: 0 };
        if (m.winnerId === playerId) byType[type].wins++;
        else byType[type].losses++;
      });
      return byType;
    },
    [state.matches]
  );

  const getStreak = useCallback(
    (playerId) => {
      const completed = state.matches
        .filter(
          (m) =>
            m.status === 'completed' &&
            (m.player1Id === playerId || m.player2Id === playerId)
        )
        .sort((a, b) => new Date(b.date) - new Date(a.date));
      if (completed.length === 0) return { type: 'none', count: 0 };
      const firstResult = completed[0].winnerId === playerId ? 'W' : 'L';
      let count = 0;
      for (const m of completed) {
        const result = m.winnerId === playerId ? 'W' : 'L';
        if (result === firstResult) count++;
        else break;
      }
      return { type: firstResult, count };
    },
    [state.matches]
  );

  const getRecentForm = useCallback(
    (playerId) => {
      return state.matches
        .filter(
          (m) =>
            m.status === 'completed' &&
            (m.player1Id === playerId || m.player2Id === playerId)
        )
        .sort((a, b) => new Date(b.date) - new Date(a.date))
        .slice(0, 10)
        .map((m) => (m.winnerId === playerId ? 'W' : 'L'));
    },
    [state.matches]
  );

  const value = {
    state,
    dispatch,
    getPlayerById,
    getPlayerMatches,
    getPlayerRecord,
    getPlayerRecordBySurface,
    getPlayerRecordByType,
    getStreak,
    getRecentForm,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) throw new Error('useApp must be used within AppProvider');
  return context;
}
