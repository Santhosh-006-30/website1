import { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Eye, EyeOff, Lock, Mail, Shield, AlertCircle, Info } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { isSupabaseConfigured } from '../lib/supabase';

export function AdminLogin() {
  const defaultDemo = !isSupabaseConfigured && import.meta.env.DEV;
  const [email, setEmail] = useState(defaultDemo ? 'admin@lia.org' : '');
  const [password, setPassword] = useState(defaultDemo ? 'admin123' : '');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const from = (location.state as { from?: Location })?.from?.pathname ?? '/admin';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password.trim()) {
      setError('Please enter your email and password.');
      return;
    }
    setLoading(true);
    setError('');
    try {
      await login(email.trim(), password);
      navigate(from, { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Login failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="min-h-screen flex items-center justify-center p-4 relative overflow-hidden"
      style={{ background: 'linear-gradient(135deg, #050c18 0%, #07111F 50%, #0a1628 100%)' }}
    >
      {/* Ambient glow */}
      <div className="absolute inset-0 pointer-events-none">
        <div
          className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[600px] h-[600px] rounded-full opacity-10"
          style={{ background: 'radial-gradient(circle, #D7B65A 0%, transparent 70%)' }}
        />
        <div className="bg-grid-pattern absolute inset-0 opacity-30" />
      </div>

      <div className="w-full max-w-md relative z-10">
        {/* Logo & Branding */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl mb-4"
            style={{
              background: 'linear-gradient(135deg, rgba(215,182,90,0.2) 0%, rgba(184,150,53,0.1) 100%)',
              border: '1px solid rgba(215,182,90,0.3)',
            }}
          >
            <Shield className="w-8 h-8 text-[#D7B65A]" />
          </div>
          <h1 className="text-2xl font-bold text-slate-100 mb-1">LIA Admin</h1>
          <p className="text-slate-400 text-sm">
            Rotaract Club of Lead India Ahead
          </p>
          <div className="inline-block mt-2 px-3 py-1 rounded-full text-xs font-medium"
            style={{
              background: 'rgba(215,182,90,0.1)',
              border: '1px solid rgba(215,182,90,0.2)',
              color: '#D7B65A',
            }}
          >
            MAAYON 2026–27 CMS
          </div>
        </div>

        {/* Login Card */}
        <div
          className="rounded-2xl p-8"
          style={{
            background: 'rgba(10, 20, 38, 0.85)',
            backdropFilter: 'blur(20px)',
            border: '1px solid rgba(255,255,255,0.08)',
            boxShadow: '0 24px 64px rgba(0,0,0,0.5)',
          }}
        >
          <h2 className="text-lg font-semibold text-slate-100 mb-6">Administrator Login</h2>

          {!isSupabaseConfigured && import.meta.env.DEV && (
            <div className="flex items-center gap-2.5 p-3.5 rounded-xl mb-6 bg-[#C9A961]/10 border border-[#C9A961]/25 text-[#E8D89A] text-xs">
              <Info className="w-4 h-4 text-[#C9A961] shrink-0" />
              <span><strong>Local Dev Mode:</strong> Demo admin credentials are ready. Click <strong>Sign In</strong> below to enter.</span>
            </div>
          )}

          {!isSupabaseConfigured && !import.meta.env.DEV && (
            <div className="flex items-center gap-2.5 p-3.5 rounded-xl mb-6 bg-amber-500/10 border border-amber-500/25 text-amber-200 text-xs">
              <Info className="w-4 h-4 text-amber-400 shrink-0" />
              <span><strong>Setup Required:</strong> Set <code>VITE_SUPABASE_URL</code> and <code>VITE_SUPABASE_ANON_KEY</code> in your deployment environment variables.</span>
            </div>
          )}

          {error && (
            <div className="flex items-start gap-3 p-4 rounded-xl mb-6"
              style={{ background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.2)' }}
            >
              <AlertCircle className="w-5 h-5 text-red-400 flex-shrink-0 mt-0.5" />
              <p className="text-red-300 text-sm leading-relaxed">{error}</p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Email */}
            <div>
              <label htmlFor="admin-email" className="block text-sm font-medium text-slate-300 mb-2">
                Email Address
              </label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-slate-500 w-4 h-4" />
                <input
                  id="admin-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  autoComplete="username"
                  autoFocus
                  disabled={loading}
                  className="w-full pl-10 pr-4 py-3 rounded-xl text-slate-100 placeholder-slate-500 text-sm transition-all disabled:opacity-50"
                  style={{
                    background: 'rgba(255,255,255,0.05)',
                    border: '1px solid rgba(255,255,255,0.1)',
                    outline: 'none',
                  }}
                  onFocus={(e) => { e.target.style.borderColor = 'rgba(215,182,90,0.5)'; }}
                  onBlur={(e) => { e.target.style.borderColor = 'rgba(255,255,255,0.1)'; }}
                  placeholder="racleadindiaahead2021@gmail.com"
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <label htmlFor="admin-password" className="block text-sm font-medium text-slate-300 mb-2">
                Password
              </label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                <input
                  id="admin-password"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="current-password"
                  disabled={loading}
                  className="w-full pl-10 pr-12 py-3 rounded-xl text-slate-100 placeholder-slate-500 text-sm transition-all disabled:opacity-50"
                  style={{
                    background: 'rgba(255,255,255,0.05)',
                    border: '1px solid rgba(255,255,255,0.1)',
                    outline: 'none',
                  }}
                  onFocus={(e) => { e.target.style.borderColor = 'rgba(215,182,90,0.5)'; }}
                  onBlur={(e) => { e.target.style.borderColor = 'rgba(255,255,255,0.1)'; }}
                  placeholder="Enter your password"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300 transition-colors"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-xl font-semibold text-sm transition-all disabled:opacity-60 disabled:cursor-not-allowed mt-2"
              style={{
                background: loading
                  ? 'rgba(215,182,90,0.6)'
                  : 'linear-gradient(135deg, #D7B65A 0%, #B89635 100%)',
                color: '#07111F',
                boxShadow: '0 4px 20px rgba(215,182,90,0.3)',
              }}
            >
              {loading ? (
                <span className="flex items-center justify-center gap-2">
                  <span className="w-4 h-4 border-2 border-[#07111F]/30 border-t-[#07111F] rounded-full animate-spin" />
                  Signing in…
                </span>
              ) : (
                'Sign In'
              )}
            </button>
          </form>

          <p className="text-center text-xs text-slate-600 mt-6">
            Administrator access only. No public registration.
          </p>
        </div>

        <p className="text-center text-xs text-slate-700 mt-4">
          Rotaract Club of Lead India Ahead &copy; {new Date().getFullYear()}
        </p>
      </div>
    </div>
  );
}
