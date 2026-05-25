import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { api } from '@/src/api/client';
import { Droplets, Eye, EyeOff, Sparkles } from 'lucide-react';

interface LoginViewProps {
  onLogin: (userData: { id: string; username: string; email: string; token: string }) => void;
}

// Animated Cycle Ring
function CycleRing() {
  const size = 260;
  const cx = size / 2;
  const cy = size / 2;
  const r = 100;
  const circumference = 2 * Math.PI * r;
  const phases = [
    { name: 'Menstrual', color: '#e879a0', fraction: 0.18 },
    { name: 'Follicular', color: '#a855f7', fraction: 0.25 },
    { name: 'Ovulatory', color: '#fb923c', fraction: 0.11 },
    { name: 'Luteal', color: '#38bdf8', fraction: 0.46 },
  ];

  let offset = 0;
  const arcs = phases.map(p => {
    const dash = circumference * p.fraction;
    const gap = circumference - dash;
    const startOffset = circumference - offset * circumference;
    offset += p.fraction;
    return { ...p, dash, gap, startOffset };
  });

  return (
    <div className="relative flex items-center justify-center" style={{ width: size, height: size }}>
      {/* Glow rings */}
      <div className="absolute inset-0 rounded-full" style={{ boxShadow: '0 0 60px rgba(232,121,160,0.25), 0 0 120px rgba(168,85,247,0.15)' }} />

      <svg width={size} height={size} className="absolute inset-0">
        {/* Background ring */}
        <circle cx={cx} cy={cy} r={r} fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth={20} />

        {/* Phase arcs */}
        {arcs.map((arc, i) => (
          <motion.circle
            key={arc.name}
            cx={cx} cy={cy} r={r}
            fill="none"
            stroke={arc.color}
            strokeWidth={20}
            strokeDasharray={`${arc.dash} ${arc.gap}`}
            strokeDashoffset={arc.startOffset}
            strokeLinecap="round"
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: i * 0.15, duration: 0.8, ease: 'easeOut' }}
            style={{ filter: `drop-shadow(0 0 6px ${arc.color}80)` }}
          />
        ))}

        {/* Rotating indicator dot */}
        <motion.circle
          cx={cx}
          cy={cy - r}
          r={7}
          fill="#e879a0"
          style={{ filter: 'drop-shadow(0 0 6px #e879a0)' }}
          animate={{ rotate: 360 }}
          transition={{ duration: 20, repeat: Infinity, ease: 'linear' }}
          transformOrigin={`${cx}px ${cy}px`}
        />
      </svg>

      {/* Center text */}
      <div className="relative flex flex-col items-center gap-1 text-center">
        <span className="text-4xl">🌸</span>
        <span className="font-display font-bold text-lg text-gradient">CycleFlow</span>
        <span className="text-xs" style={{ color: 'var(--color-muted)' }}>Your body, understood</span>
      </div>
    </div>
  );
}

export function LoginView({ onLogin }: LoginViewProps) {
  const [isRegister, setIsRegister] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [username, setUsername] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      let result;
      if (isRegister) {
        result = await api.register({ username, email, password });
      } else {
        result = await api.login({ email, password });
      }
      onLogin({ ...result, token: result.token });
    } catch (err: any) {
      setError(err?.response?.data?.error || 'Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleDemo = () => {
    setEmail('demo@cycleflow.app');
    setPassword('demo123');
    setIsRegister(false);
  };

  return (
    <div className="min-h-screen flex" style={{ background: 'var(--color-bg)' }}>
      {/* Ambient bg */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-[-20%] left-[-10%] w-[60%] h-[60%] rounded-full" style={{ background: 'radial-gradient(circle, rgba(232,121,160,0.12) 0%, transparent 70%)' }} />
        <div className="absolute bottom-[-20%] right-[-10%] w-[50%] h-[50%] rounded-full" style={{ background: 'radial-gradient(circle, rgba(168,85,247,0.12) 0%, transparent 70%)' }} />
      </div>

      {/* Left: visual */}
      <div className="hidden lg:flex flex-1 flex-col items-center justify-center px-16 gap-12 relative">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8, ease: 'easeOut' }}
        >
          <CycleRing />
        </motion.div>

        <motion.div
          className="text-center max-w-sm space-y-3"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4, duration: 0.7 }}
        >
          <h2 className="font-display text-2xl font-bold" style={{ color: 'var(--color-on-surface)' }}>
            Track your cycle with compassion
          </h2>
          <p className="text-sm leading-relaxed" style={{ color: 'var(--color-muted)' }}>
            CycleFlow gives you beautifully visual insights, phase-aware tips, and a private journal — all stored only on your device.
          </p>

          <div className="flex flex-wrap justify-center gap-2 pt-2">
            {['Menstrual 🌹', 'Follicular 🌱', 'Ovulatory ☀️', 'Luteal 🍂'].map(p => (
              <span key={p} className="text-xs px-3 py-1.5 rounded-full font-medium" style={{ background: 'var(--color-surface-elevated)', color: 'var(--color-muted)', border: '1px solid rgba(255,255,255,0.08)' }}>
                {p}
              </span>
            ))}
          </div>
        </motion.div>
      </div>

      {/* Right: form */}
      <div className="flex-1 lg:max-w-md flex items-center justify-center px-6 py-12">
        <motion.div
          className="w-full max-w-sm space-y-6"
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6 }}
        >
          {/* Logo (mobile) */}
          <div className="flex items-center gap-3 lg:hidden">
            <div className="w-10 h-10 rounded-xl gradient-primary flex items-center justify-center">
              <Droplets size={22} className="text-white" fill="currentColor" />
            </div>
            <span className="font-display text-2xl font-bold text-gradient">CycleFlow</span>
          </div>

          <div>
            <h1 className="font-display text-3xl font-bold" style={{ color: 'var(--color-on-surface)' }}>
              {isRegister ? 'Create account' : 'Welcome back'}
            </h1>
            <p className="mt-1 text-sm" style={{ color: 'var(--color-muted)' }}>
              {isRegister ? 'Join CycleFlow — private & secure' : 'Sign in to continue your journey'}
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <AnimatePresence>
              {isRegister && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                >
                  <label className="block text-xs font-semibold mb-1.5" style={{ color: 'var(--color-muted)' }}>Username</label>
                  <input
                    type="text"
                    value={username}
                    onChange={e => setUsername(e.target.value)}
                    placeholder="Your display name"
                    required={isRegister}
                    className="w-full px-4 py-3 text-sm"
                    style={{ background: 'var(--color-surface-elevated)', borderColor: 'rgba(255,255,255,0.1)' }}
                  />
                </motion.div>
              )}
            </AnimatePresence>

            <div>
              <label className="block text-xs font-semibold mb-1.5" style={{ color: 'var(--color-muted)' }}>Email</label>
              <input
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="your@email.com"
                required
                className="w-full px-4 py-3 text-sm"
                style={{ background: 'var(--color-surface-elevated)', borderColor: 'rgba(255,255,255,0.1)' }}
              />
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1.5" style={{ color: 'var(--color-muted)' }}>Password</label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  placeholder="••••••••"
                  required
                  className="w-full px-4 py-3 pr-11 text-sm"
                  style={{ background: 'var(--color-surface-elevated)', borderColor: 'rgba(255,255,255,0.1)' }}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(v => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer"
                  style={{ color: 'var(--color-muted)' }}
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            {error && (
              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="text-sm px-3 py-2 rounded-lg"
                style={{ background: 'rgba(248,113,113,0.1)', color: 'var(--color-error)', border: '1px solid rgba(248,113,113,0.2)' }}
              >
                {error}
              </motion.p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 rounded-xl font-bold text-white gradient-primary transition-all hover:opacity-90 active:scale-95 cursor-pointer disabled:opacity-60"
            >
              {loading ? 'Please wait...' : isRegister ? 'Create Account' : 'Sign In'}
            </button>
          </form>

          <div className="flex items-center gap-3">
            <div className="flex-1 h-px" style={{ background: 'rgba(255,255,255,0.08)' }} />
            <span className="text-xs" style={{ color: 'var(--color-muted)' }}>or</span>
            <div className="flex-1 h-px" style={{ background: 'rgba(255,255,255,0.08)' }} />
          </div>

          <button
            type="button"
            onClick={handleDemo}
            className="w-full py-3 rounded-xl font-semibold text-sm transition-all hover:opacity-80 active:scale-95 cursor-pointer flex items-center justify-center gap-2"
            style={{ background: 'var(--color-surface-elevated)', color: 'var(--color-on-surface)', border: '1px solid rgba(255,255,255,0.1)' }}
          >
            <Sparkles size={16} style={{ color: 'var(--color-primary)' }} />
            Try Demo Mode
          </button>

          <p className="text-center text-sm" style={{ color: 'var(--color-muted)' }}>
            {isRegister ? 'Already have an account?' : "Don't have an account?"}{' '}
            <button
              type="button"
              onClick={() => { setIsRegister(v => !v); setError(''); }}
              className="font-semibold cursor-pointer"
              style={{ color: 'var(--color-primary)' }}
            >
              {isRegister ? 'Sign in' : 'Create one'}
            </button>
          </p>
        </motion.div>
      </div>
    </div>
  );
}
