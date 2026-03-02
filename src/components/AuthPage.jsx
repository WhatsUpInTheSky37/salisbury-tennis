import React, { useState } from 'react';
import { useApp } from '../AppContext.jsx';
import { LogIn, UserPlus, Eye, EyeOff } from 'lucide-react';

export default function AuthPage() {
  const { state, dispatch } = useApp();
  const [mode, setMode] = useState('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [username, setUsername] = useState('');
  const [name, setName] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');

  const handleLogin = (e) => {
    e.preventDefault();
    setError('');
    const user = state.players.find(
      (p) => (p.email === email || p.username === email) && p.password === password
    );
    if (user) {
      dispatch({ type: 'LOGIN', payload: { email, password } });
    } else {
      setError('Invalid email/username or password');
    }
  };

  const handleRegister = (e) => {
    e.preventDefault();
    setError('');
    if (state.players.some((p) => p.email === email)) {
      setError('Email already registered');
      return;
    }
    if (state.players.some((p) => p.username === username)) {
      setError('Username already taken');
      return;
    }
    dispatch({ type: 'REGISTER', payload: { username, email, password, name } });
  };

  const quickLogin = (player) => {
    dispatch({ type: 'LOGIN', payload: { email: player.email, password: player.password } });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-court-dark via-court-green to-court-light flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="text-6xl mb-4">🎾</div>
          <h1 className="text-4xl font-bold text-white tracking-tight">
            Tennis <span className="text-ball-yellow">at the Park</span>
          </h1>
          <p className="text-court-line mt-2 text-lg">Find players. Schedule matches. Track scores.</p>
        </div>

        <div className="bg-white rounded-2xl shadow-2xl overflow-hidden">
          <div className="flex">
            <button
              onClick={() => { setMode('login'); setError(''); }}
              className={`flex-1 py-3 text-sm font-semibold transition-colors ${
                mode === 'login'
                  ? 'bg-court-green text-white'
                  : 'bg-gray-100 text-gray-500 hover:bg-gray-200'
              }`}
            >
              <LogIn size={16} className="inline mr-1.5 -mt-0.5" />
              Sign In
            </button>
            <button
              onClick={() => { setMode('register'); setError(''); }}
              className={`flex-1 py-3 text-sm font-semibold transition-colors ${
                mode === 'register'
                  ? 'bg-court-green text-white'
                  : 'bg-gray-100 text-gray-500 hover:bg-gray-200'
              }`}
            >
              <UserPlus size={16} className="inline mr-1.5 -mt-0.5" />
              Register
            </button>
          </div>

          <form
            onSubmit={mode === 'login' ? handleLogin : handleRegister}
            className="p-6 space-y-4"
          >
            {mode === 'register' && (
              <>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Full Name</label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-court-green focus:border-transparent outline-none transition"
                    placeholder="John Doe"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Username</label>
                  <input
                    type="text"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-court-green focus:border-transparent outline-none transition"
                    placeholder="tennispro42"
                    required
                  />
                </div>
              </>
            )}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                {mode === 'login' ? 'Email or Username' : 'Email'}
              </label>
              <input
                type={mode === 'register' ? 'email' : 'text'}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-court-green focus:border-transparent outline-none transition"
                placeholder={mode === 'login' ? 'alex@example.com or alexserve' : 'you@example.com'}
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Password</label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-court-green focus:border-transparent outline-none transition pr-10"
                  placeholder="••••••••"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            {error && (
              <div className="bg-red-50 text-red-600 text-sm p-3 rounded-lg border border-red-200">
                {error}
              </div>
            )}

            <button
              type="submit"
              className="w-full py-3 bg-court-green text-white font-semibold rounded-lg hover:bg-court-light transition-colors shadow-md"
            >
              {mode === 'login' ? 'Sign In' : 'Create Account'}
            </button>
          </form>

          <div className="px-6 pb-6">
            <p className="text-xs text-gray-400 text-center mb-3">Quick login as a demo player:</p>
            <div className="grid grid-cols-2 gap-2">
              {state.players.slice(0, 4).map((p) => (
                <button
                  key={p.id}
                  onClick={() => quickLogin(p)}
                  className="flex items-center gap-2 px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg hover:bg-court-line hover:border-court-green transition-all text-left"
                >
                  <img src={p.avatar} alt="" className="w-7 h-7 rounded-full" />
                  <div>
                    <div className="text-xs font-semibold text-gray-700">{p.name.split(' ')[0]}</div>
                    <div className="text-[10px] text-gray-400">{p.skillLabel}</div>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>

        <p className="text-center text-court-line/60 text-xs mt-6">
          All passwords for demo accounts: password123
        </p>
      </div>
    </div>
  );
}
