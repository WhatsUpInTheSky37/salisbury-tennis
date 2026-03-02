import React, { useState } from 'react';
import { useApp } from '../AppContext.jsx';
import {
  Menu,
  X,
  Bell,
  LogOut,
  User,
  Home,
  Search,
  Calendar,
  Trophy,
  Users,
  ClipboardList,
} from 'lucide-react';

const NAV_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', icon: Home },
  { id: 'find', label: 'Find Players', icon: Search },
  { id: 'matches', label: 'Matches', icon: Calendar },
  { id: 'scoring', label: 'Score Match', icon: ClipboardList },
  { id: 'leaderboard', label: 'Leaderboard', icon: Trophy },
  { id: 'community', label: 'Community', icon: Users },
];

export default function Header({ currentPage, setCurrentPage }) {
  const { state, dispatch } = useApp();
  const [menuOpen, setMenuOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);

  const unreadCount = state.notifications.filter((n) => !n.read).length;
  const pendingRequests = state.matchRequests.filter(
    (r) => r.toId === state.currentUser?.id && r.status === 'pending'
  ).length;
  const totalBadge = unreadCount + pendingRequests;

  return (
    <header className="bg-court-dark text-white shadow-lg sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center gap-3">
            <button
              className="md:hidden p-2 rounded-lg hover:bg-court-green transition-colors"
              onClick={() => setMenuOpen(!menuOpen)}
            >
              {menuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
            <div
              className="flex items-center gap-2 cursor-pointer"
              onClick={() => setCurrentPage('dashboard')}
            >
              <span className="text-2xl">🎾</span>
              <h1 className="text-xl font-bold tracking-tight">
                Tennis <span className="text-ball-yellow">at the Park</span>
              </h1>
            </div>
          </div>

          <nav className="hidden md:flex items-center gap-1">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  onClick={() => setCurrentPage(item.id)}
                  className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium transition-all ${
                    currentPage === item.id
                      ? 'bg-court-green text-white'
                      : 'text-gray-300 hover:text-white hover:bg-white/10'
                  }`}
                >
                  <Icon size={16} />
                  {item.label}
                </button>
              );
            })}
          </nav>

          <div className="flex items-center gap-2">
            <div className="relative">
              <button
                onClick={() => setNotifOpen(!notifOpen)}
                className="p-2 rounded-lg hover:bg-court-green transition-colors relative"
              >
                <Bell size={20} />
                {totalBadge > 0 && (
                  <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center font-bold">
                    {totalBadge}
                  </span>
                )}
              </button>
              {notifOpen && (
                <NotificationDropdown
                  onClose={() => setNotifOpen(false)}
                  setCurrentPage={setCurrentPage}
                />
              )}
            </div>
            <button
              onClick={() => setCurrentPage('profile')}
              className="flex items-center gap-2 p-1.5 rounded-lg hover:bg-court-green transition-colors"
            >
              <img
                src={state.currentUser?.avatar}
                alt=""
                className="w-8 h-8 rounded-full bg-white/20"
              />
              <span className="hidden lg:block text-sm font-medium">
                {state.currentUser?.name?.split(' ')[0]}
              </span>
            </button>
            <button
              onClick={() => dispatch({ type: 'LOGOUT' })}
              className="p-2 rounded-lg hover:bg-red-600/80 transition-colors"
              title="Sign Out"
            >
              <LogOut size={18} />
            </button>
          </div>
        </div>
      </div>

      {menuOpen && (
        <div className="md:hidden bg-court-dark border-t border-white/10 pb-3">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                onClick={() => {
                  setCurrentPage(item.id);
                  setMenuOpen(false);
                }}
                className={`w-full flex items-center gap-3 px-6 py-3 text-sm font-medium transition-colors ${
                  currentPage === item.id
                    ? 'bg-court-green text-white'
                    : 'text-gray-300 hover:text-white hover:bg-white/10'
                }`}
              >
                <Icon size={18} />
                {item.label}
              </button>
            );
          })}
        </div>
      )}
    </header>
  );
}

function NotificationDropdown({ onClose, setCurrentPage }) {
  const { state, dispatch } = useApp();
  const pendingRequests = state.matchRequests.filter(
    (r) => r.toId === state.currentUser?.id && r.status === 'pending'
  );

  return (
    <div className="absolute right-0 top-12 w-80 bg-white rounded-xl shadow-2xl border border-gray-200 overflow-hidden z-50">
      <div className="p-3 bg-court-dark text-white font-semibold text-sm flex justify-between items-center">
        <span>Notifications</span>
        <button onClick={onClose} className="hover:text-ball-yellow">
          <X size={16} />
        </button>
      </div>
      <div className="max-h-80 overflow-y-auto">
        {pendingRequests.length > 0 && (
          <div>
            {pendingRequests.map((req) => (
              <PendingRequestItem key={req.id} request={req} />
            ))}
          </div>
        )}
        {state.notifications.map((notif) => (
          <div
            key={notif.id}
            className={`px-4 py-3 border-b border-gray-100 text-sm ${
              notif.read ? 'bg-white' : 'bg-green-50'
            }`}
            onClick={() =>
              dispatch({ type: 'MARK_NOTIFICATION_READ', payload: notif.id })
            }
          >
            <p className="text-gray-700">{notif.message}</p>
            <p className="text-xs text-gray-400 mt-1">{notif.date}</p>
          </div>
        ))}
        {pendingRequests.length === 0 && state.notifications.length === 0 && (
          <div className="p-6 text-center text-gray-400 text-sm">
            No notifications
          </div>
        )}
      </div>
    </div>
  );
}

function PendingRequestItem({ request }) {
  const { dispatch, getPlayerById } = useApp();
  const from = getPlayerById(request.fromId);

  return (
    <div className="px-4 py-3 border-b border-gray-100 bg-yellow-50">
      <div className="flex items-center gap-2 mb-1">
        <img src={from?.avatar} alt="" className="w-6 h-6 rounded-full" />
        <span className="text-sm font-semibold text-gray-800">{from?.name}</span>
      </div>
      <p className="text-sm text-gray-600 mb-1">{request.message}</p>
      <p className="text-xs text-gray-400 mb-2">
        {request.date} at {request.time} — {request.location}
      </p>
      <div className="flex gap-2">
        <button
          onClick={() =>
            dispatch({
              type: 'RESPOND_CHALLENGE',
              payload: { requestId: request.id, status: 'accepted' },
            })
          }
          className="px-3 py-1 bg-green-600 text-white text-xs font-semibold rounded-lg hover:bg-green-700"
        >
          Accept
        </button>
        <button
          onClick={() =>
            dispatch({
              type: 'RESPOND_CHALLENGE',
              payload: { requestId: request.id, status: 'declined' },
            })
          }
          className="px-3 py-1 bg-red-500 text-white text-xs font-semibold rounded-lg hover:bg-red-600"
        >
          Decline
        </button>
      </div>
    </div>
  );
}
