import { useState } from 'react';
import { motion } from 'motion/react';
import { Mail, Lock, Check, Chrome, Apple, User as UserIcon } from 'lucide-react';
import { GlassPanel } from '@/src/components/GlassPanel';
import { api } from '@/src/api/client';

interface LoginViewProps {
  onLogin: (data: { id: string; username: string; email: string; token: string }) => void;
}

export function LoginView({ onLogin }: LoginViewProps) {
  const [isRegister, setIsRegister] = useState(false);
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const result = isRegister
        ? await api.register({ username, email, password })
        : await api.login({ email, password });
      onLogin(result);
    } catch (err: any) {
      setError(err.response?.data?.error || 'Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mesh-bg min-h-screen flex items-center justify-center p-4">
      <main className="flex flex-col md:flex-row w-full max-w-6xl h-auto md:h-[800px] rounded-3xl overflow-hidden bg-surface shadow-2xl">
        <section className="relative hidden md:flex md:w-1/2 h-full overflow-hidden">
          <motion.img
            initial={{ scale: 1.1 }}
            animate={{ scale: 1 }}
            transition={{ duration: 1.5, ease: "easeOut" }}
            className="absolute inset-0 w-full h-full object-cover"
            src="https://images.unsplash.com/photo-1518531933037-91b2f5f229cc?w=800"
            alt="CycleFlow"
            referrerPolicy="no-referrer"
          />
          <div className="absolute inset-0 bg-primary/10 mix-blend-multiply" />
          <div className="absolute inset-0 flex flex-col justify-end p-12 bg-gradient-to-t from-black/40 to-transparent">
            <motion.h1 initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }} className="font-display text-5xl text-white mb-4">
              CycleFlow
            </motion.h1>
            <motion.p initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.7 }} className="font-sans text-lg text-white/90 max-w-md">
              Empathetic tracking for every phase of your journey.
            </motion.p>
          </div>
        </section>

        <section className="w-full md:w-1/2 flex flex-col justify-center items-center p-8 md:p-16">
          <GlassPanel initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="w-full max-w-md p-10">
            <header className="mb-8 text-center md:text-left">
              <div className="md:hidden mb-6 flex justify-center">
                <span className="font-display text-3xl text-primary">CycleFlow</span>
              </div>
              <h2 className="font-display text-3xl text-on-surface mb-2">{isRegister ? 'Create account' : 'Welcome back'}</h2>
              <p className="text-on-surface-variant">{isRegister ? 'Start your tracking journey.' : 'Your supportive digital companion awaits.'}</p>
            </header>

            <form className="space-y-6" onSubmit={handleSubmit}>
              {isRegister && (
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-on-surface-variant px-1">Username</label>
                  <div className="relative">
                    <UserIcon className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-on-surface-variant/60" />
                    <input
                      className="w-full pl-12 pr-4 py-4 rounded-xl bg-surface-container-low border-none soft-inset focus:ring-2 focus:ring-primary/20 text-on-surface outline-hidden"
                      placeholder="yourname"
                      type="text"
                      required
                      value={username}
                      onChange={e => setUsername(e.target.value)}
                    />
                  </div>
                </div>
              )}
              <div className="space-y-2">
                <label className="text-sm font-semibold text-on-surface-variant px-1">Email Address</label>
                <div className="relative">
                  <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-on-surface-variant/60" />
                  <input
                    className="w-full pl-12 pr-4 py-4 rounded-xl bg-surface-container-low border-none soft-inset focus:ring-2 focus:ring-primary/20 text-on-surface outline-hidden"
                    placeholder="hello@example.com"
                    type="email"
                    required
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                  />
                </div>
              </div>
              <div className="space-y-2">
                <div className="flex justify-between items-center px-1">
                  <label className="text-sm font-semibold text-on-surface-variant">Password</label>
                  {!isRegister && <a href="#" className="text-sm font-semibold text-primary hover:underline">Forgot?</a>}
                </div>
                <div className="relative">
                  <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-on-surface-variant/60" />
                  <input
                    className="w-full pl-12 pr-4 py-4 rounded-xl bg-surface-container-low border-none soft-inset focus:ring-2 focus:ring-primary/20 text-on-surface outline-hidden"
                    placeholder="••••••••"
                    type="password"
                    required
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                  />
                </div>
              </div>

              {error && <p className="text-error text-sm font-semibold">{error}</p>}

              <button
                className="w-full py-4 primary-gradient text-white font-display text-xl rounded-full shadow-lg shadow-primary/20 hover:scale-[1.02] active:scale-95 transition-all cursor-pointer disabled:opacity-50"
                type="submit"
                disabled={loading}
              >
                {loading ? 'Please wait...' : isRegister ? 'Create Account' : 'Sign In'}
              </button>

              <div className="relative py-4">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-outline-variant" />
                </div>
                <div className="relative flex justify-center text-sm">
                  <span className="bg-surface-container-lowest px-4 text-on-surface-variant">Or continue with</span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <button type="button" className="flex items-center justify-center gap-2 py-3 px-4 glass-panel rounded-xl hover:bg-surface-container-high transition-colors cursor-pointer">
                  <Chrome className="w-5 h-5 text-on-surface-variant" />
                  <span className="text-sm font-semibold text-on-surface-variant">Google</span>
                </button>
                <button type="button" className="flex items-center justify-center gap-2 py-3 px-4 glass-panel rounded-xl hover:bg-surface-container-high transition-colors cursor-pointer">
                  <Apple className="w-5 h-5 text-on-surface-variant" />
                  <span className="text-sm font-semibold text-on-surface-variant">Apple</span>
                </button>
              </div>
            </form>

            <footer className="mt-8 text-center">
              <p className="text-sm text-on-surface-variant">
                {isRegister ? 'Already have an account?' : "New to CycleFlow?"}{' '}
                <button onClick={() => { setIsRegister(!isRegister); setError(''); }} className="text-primary font-bold hover:underline cursor-pointer">
                  {isRegister ? 'Sign in' : 'Create an account'}
                </button>
              </p>
            </footer>
          </GlassPanel>
        </section>
      </main>
    </div>
  );
}
