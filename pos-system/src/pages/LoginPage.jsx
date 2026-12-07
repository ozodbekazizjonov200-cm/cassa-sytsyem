import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { Lock, Delete, ArrowRight, ShoppingBag, Eye, EyeOff, ShieldAlert, Clock, AlertTriangle } from 'lucide-react';

const MAX_ATTEMPTS = 5;
const LOCKOUT_DURATION_MS = 60 * 60 * 1000; // 1 soat (3600 soniya)

function formatTime(ms) {
  if (ms <= 0) return '00:00:00';
  const totalSeconds = Math.ceil(ms / 1000);
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
}

export default function LoginPage() {
  const { login, settings } = useApp();
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  // Load persistent failed attempts and lockout expiration from localStorage
  const [failedAttempts, setFailedAttempts] = useState(() => {
    try {
      const v = localStorage.getItem('pos_failed_attempts');
      return v ? parseInt(v, 10) : 0;
    } catch {
      return 0;
    }
  });

  const [lockoutUntil, setLockoutUntil] = useState(() => {
    try {
      const v = localStorage.getItem('pos_lockout_until');
      return v ? parseInt(v, 10) : null;
    } catch {
      return null;
    }
  });

  const [remainingMs, setRemainingMs] = useState(() => {
    if (!lockoutUntil) return 0;
    return Math.max(0, lockoutUntil - Date.now());
  });

  const isLocked = lockoutUntil && remainingMs > 0;

  // Real-time Countdown timer for lockout duration
  useEffect(() => {
    if (!lockoutUntil) {
      setRemainingMs(0);
      return;
    }

    const checkLock = () => {
      const left = lockoutUntil - Date.now();
      if (left <= 0) {
        setRemainingMs(0);
        setLockoutUntil(null);
        setFailedAttempts(0);
        localStorage.removeItem('pos_lockout_until');
        localStorage.removeItem('pos_failed_attempts');
        setError('');
      } else {
        setRemainingMs(left);
      }
    };

    checkLock();
    const interval = setInterval(checkLock, 1000);
    return () => clearInterval(interval);
  }, [lockoutUntil]);

  const performLogin = (pinToTest) => {
    if (isLocked) return;

    const pin = pinToTest !== undefined ? pinToTest : password;
    if (!pin) {
      setError("Parolni kiriting");
      return;
    }
    setLoading(true);
    setError('');

    setTimeout(() => {
      const ok = login(pin);
      if (ok) {
        // Successful login: reset attempts and remove lockout
        setFailedAttempts(0);
        setLockoutUntil(null);
        localStorage.removeItem('pos_failed_attempts');
        localStorage.removeItem('pos_lockout_until');
      } else {
        // Failed login
        const newAttempts = failedAttempts + 1;
        setFailedAttempts(newAttempts);
        localStorage.setItem('pos_failed_attempts', String(newAttempts));
        setPassword('');

        if (newAttempts >= MAX_ATTEMPTS) {
          // Lock out for 1 hour
          const lockTime = Date.now() + LOCKOUT_DURATION_MS;
          setLockoutUntil(lockTime);
          localStorage.setItem('pos_lockout_until', String(lockTime));
          setRemainingMs(LOCKOUT_DURATION_MS);
          setError("5 marta noto'g'ri parol kiritildi! Tizim 1 soatga bloklandi.");
        } else {
          const left = MAX_ATTEMPTS - newAttempts;
          setError(`Noto'g'ri parol! Yana ${left} ta imkoniyat qoldi.`);
        }
      }
      setLoading(false);
    }, 200);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!isLocked) performLogin();
  };

  const handleKeyPress = (num) => {
    if (isLocked || password.length >= 4) return;
    const next = password + num;
    setPassword(next);
    setError('');
    // Auto submit when 4 digits reached
    if (next.length === 4) {
      performLogin(next);
    }
  };

  const handleBackspace = () => {
    if (isLocked) return;
    setPassword(p => p.slice(0, -1));
    setError('');
  };

  const handleClear = () => {
    if (isLocked) return;
    setPassword('');
    setError('');
  };

  const remainingAttempts = Math.max(0, MAX_ATTEMPTS - failedAttempts);

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-teal-50 via-white to-teal-100 p-4 select-none">
      <div className="w-full max-w-sm animate-fadeIn">
        {/* Brand Header */}
        <div className="text-center mb-6">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-teal-500 rounded-3xl mb-3 shadow-lg shadow-teal-500/25">
            <ShoppingBag className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-2xl font-black text-gray-900 tracking-tight">
            {settings?.storeName || 'POS Restaurant'}
          </h1>
          <p className="text-gray-500 text-xs mt-1">
            {isLocked ? "Xavfsizlik yuzasidan tizim bloklangan" : "Tizimga kirish uchun 4 xonali parolni kiriting"}
          </p>
        </div>

        {/* Card */}
        <div className="bg-white rounded-3xl shadow-card border border-gray-100 p-7">
          {/* 1. LOCKED OUT STATE: When 5 failed attempts reached */}
          {isLocked ? (
            <div className="text-center py-2 space-y-4 animate-fadeIn">
              <div className="w-16 h-16 bg-rose-50 border-2 border-rose-200 text-rose-500 rounded-3xl flex items-center justify-center mx-auto shadow-sm animate-pulse">
                <ShieldAlert className="w-8 h-8" />
              </div>

              <div>
                <h3 className="text-lg font-black text-rose-600">
                  Tizim bloklandi!
                </h3>
                <p className="text-xs text-gray-500 mt-1 max-w-xs mx-auto">
                  Ketma-ket 5 marta noto'g'ri parol kiritildi. Xavfsizlik yuzasidan tizim 1 soatga bloklandi.
                </p>
              </div>

              {/* Countdown Display */}
              <div className="bg-rose-50/80 border border-rose-100 rounded-2xl p-4">
                <div className="flex items-center justify-center gap-1.5 text-xs font-bold text-rose-700 mb-1">
                  <Clock className="w-4 h-4 text-rose-500" />
                  <span>Qayta urinish uchun qolgan vaqt:</span>
                </div>
                <p className="text-3xl font-black font-mono tracking-wider text-rose-600">
                  {formatTime(remainingMs)}
                </p>
              </div>

              <p className="text-[11px] text-gray-400">
                Iltimos, belgilangan vaqt tugashini kuting.
              </p>
            </div>
          ) : (
            /* 2. NORMAL PASSWORD ENTRY STATE */
            <form onSubmit={handleSubmit} className="space-y-5">
              {/* Password Input */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider">
                    Parol (4 xonali)
                  </label>
                  {failedAttempts > 0 && (
                    <span className="text-[11px] font-bold text-amber-600 bg-amber-50 px-2 py-0.5 rounded-lg border border-amber-200 flex items-center gap-1">
                      <AlertTriangle className="w-3 h-3" />
                      {remainingAttempts} ta imkoniyat
                    </span>
                  )}
                </div>

                {/* 4 Digit Visual Dots / Boxes */}
                <div className="flex justify-center items-center gap-3 my-3">
                  {[0, 1, 2, 3].map(idx => {
                    const hasChar = password.length > idx;
                    const char = password[idx];
                    return (
                      <div
                        key={idx}
                        className={`w-12 h-14 rounded-2xl border-2 flex items-center justify-center text-xl font-black transition-all ${
                          hasChar
                            ? 'border-teal-500 bg-teal-50/50 text-teal-700 shadow-sm scale-105'
                            : idx === password.length
                            ? 'border-teal-400 bg-white ring-2 ring-teal-200'
                            : 'border-gray-200 bg-gray-50 text-gray-400'
                        }`}
                      >
                        {hasChar ? (showPass ? char : '●') : ''}
                      </div>
                    );
                  })}
                </div>

                {/* Real Input field for keyboard typing */}
                <div className="relative mt-2">
                  <input
                    type={showPass ? 'text' : 'password'}
                    maxLength={4}
                    autoFocus
                    inputMode="numeric"
                    pattern="[0-9]*"
                    value={password}
                    disabled={loading}
                    onChange={e => {
                      const val = e.target.value.replace(/\D/g, '').slice(0, 4);
                      setPassword(val);
                      setError('');
                      if (val.length === 4) {
                        performLogin(val);
                      }
                    }}
                    className="input-field text-center tracking-[0.5em] text-lg font-bold py-2.5 pr-10"
                    placeholder="••••"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPass(!showPass)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 p-1"
                  >
                    {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>

                {/* Error Message */}
                {error && (
                  <div className="mt-2 text-center">
                    <p className="text-xs text-rose-500 font-bold animate-shake">
                      {error}
                    </p>
                  </div>
                )}
              </div>

              {/* On-Screen Touch Numpad for Touchscreen / POS Terminals */}
              <div className="grid grid-cols-3 gap-2 pt-1">
                {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map(num => (
                  <button
                    key={num}
                    type="button"
                    onClick={() => handleKeyPress(num)}
                    disabled={loading}
                    className="h-12 rounded-2xl bg-gray-50 hover:bg-teal-50 hover:text-teal-700 hover:border-teal-300 border border-gray-100 text-base font-black text-gray-800 transition-all active:scale-90 flex items-center justify-center shadow-sm disabled:opacity-50"
                  >
                    {num}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={handleClear}
                  disabled={loading}
                  className="h-12 rounded-2xl bg-gray-50 hover:bg-gray-100 text-xs font-bold text-gray-500 transition-all active:scale-90 flex items-center justify-center disabled:opacity-50"
                >
                  C
                </button>
                <button
                  type="button"
                  onClick={() => handleKeyPress('0')}
                  disabled={loading}
                  className="h-12 rounded-2xl bg-gray-50 hover:bg-teal-50 hover:text-teal-700 hover:border-teal-300 border border-gray-100 text-base font-black text-gray-800 transition-all active:scale-90 flex items-center justify-center shadow-sm disabled:opacity-50"
                >
                  0
                </button>
                <button
                  type="button"
                  onClick={handleBackspace}
                  disabled={loading}
                  className="h-12 rounded-2xl bg-gray-50 hover:bg-gray-100 text-gray-500 transition-all active:scale-90 flex items-center justify-center disabled:opacity-50"
                  title="O'chirish"
                >
                  <Delete className="w-5 h-5" />
                </button>
              </div>

              {/* Sign In Button */}
              <button
                type="submit"
                disabled={loading || password.length === 0}
                className="btn-primary w-full py-3.5 flex items-center justify-center gap-2 text-sm font-black shadow-lg shadow-teal-500/25 disabled:opacity-40 disabled:cursor-not-allowed"
              >
                {loading ? (
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                ) : (
                  <>
                    <Lock className="w-4 h-4" />
                    <span>Kirish</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
