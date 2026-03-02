import React, { useState } from 'react';
import { AppProvider, useApp } from './AppContext.jsx';
import Header from './components/Header.jsx';
import AuthPage from './components/AuthPage.jsx';
import Dashboard from './components/Dashboard.jsx';
import FindPlayers from './components/FindPlayers.jsx';
import MatchScheduling from './components/MatchScheduling.jsx';
import MatchScoring from './components/MatchScoring.jsx';
import Leaderboard from './components/Leaderboard.jsx';
import Community from './components/Community.jsx';
import ProfilePage from './components/ProfilePage.jsx';

function AppContent() {
  const { state } = useApp();
  const [currentPage, setCurrentPage] = useState('dashboard');

  if (!state.currentUser) {
    return <AuthPage />;
  }

  const renderPage = () => {
    switch (currentPage) {
      case 'dashboard':
        return <Dashboard setCurrentPage={setCurrentPage} />;
      case 'find':
        return <FindPlayers />;
      case 'matches':
        return <MatchScheduling />;
      case 'scoring':
        return <MatchScoring />;
      case 'leaderboard':
        return <Leaderboard />;
      case 'community':
        return <Community />;
      case 'profile':
        return <ProfilePage />;
      default:
        return <Dashboard setCurrentPage={setCurrentPage} />;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Header currentPage={currentPage} setCurrentPage={setCurrentPage} />
      <main className="pb-20">{renderPage()}</main>
      <footer className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 py-2 px-4 text-center text-xs text-gray-400 md:relative md:border-t-0 md:bg-transparent md:py-6">
        Tennis at the Park &copy; 2026 — Find players, schedule matches, track your game.
      </footer>
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
}
