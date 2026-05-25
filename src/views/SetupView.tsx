import { useState } from 'react';
import { motion } from 'motion/react';
import { Calendar, RefreshCw, Ruler, Bell, ArrowRight } from 'lucide-react';
import { GlassPanel } from '@/src/components/GlassPanel';
import { cn } from '@/src/lib/utils';
import { api } from '@/src/api/client';

interface SetupViewProps {
  onComplete: () => void;
}

export function SetupView({ onComplete }: SetupViewProps) {
  const [lastPeriod, setLastPeriod] = useState(new Date().toISOString().slice(0, 10));
  const [cycleLength, setCycleLength] = useState(28);
  const [isRegular, setIsRegular] = useState(true);
  const [saving, setSaving] = useState(false);
  const [reminderDays, setReminderDays] = useState<number[]>([1]);

  const toggleReminder = (days: number) => {
    setReminderDays(prev =>
      prev.includes(days) ? prev.filter(d => d !== days) : [...prev, days]
    );
  };

  const handleComplete = async () => {
    setSaving(true);
    try {
      await api.addCycle({ startDate: lastPeriod, flow: 'medium' });
      localStorage.setItem('cycleLength', String(cycleLength));
      localStorage.setItem('reminderDays', JSON.stringify(reminderDays));
      onComplete();
    } catch {
      setSaving(false);
    }
  };

  return (
    <div className="mesh-bg min-h-screen py-12 px-4">
      <main className="max-w-4xl mx-auto">
        <header className="mb-12 text-center">
          <motion.h1 initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="font-display text-4xl md:text-5xl text-primary mb-4">
            Setup Your Cycle
          </motion.h1>
          <motion.p initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="text-lg text-on-surface-variant max-w-xl mx-auto">
            Let's personalize your tracking experience.
          </motion.p>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
          <div className="md:col-span-7 flex flex-col gap-6">
            <GlassPanel initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.2 }}>
              <div className="flex items-center gap-3 mb-6">
                <div className="bg-primary-fixed p-2 rounded-xl"><Calendar className="text-primary w-6 h-6" /></div>
                <h2 className="font-display text-2xl text-on-surface">When did your last period start?</h2>
              </div>
              <div className="relative">
                <input type="date" value={lastPeriod} onChange={e => setLastPeriod(e.target.value)} className="w-full bg-surface-container-low border-none rounded-2xl py-4 px-6 soft-inset text-on-surface outline-hidden cursor-pointer" />
              </div>
            </GlassPanel>

            <GlassPanel initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.3 }}>
              <div className="flex justify-between items-center mb-2">
                <div className="flex items-center gap-3">
                  <div className="bg-tertiary-fixed p-2 rounded-xl"><RefreshCw className="text-tertiary w-6 h-6" /></div>
                  <h2 className="font-display text-2xl text-on-surface">Is your cycle regular?</h2>
                </div>
                <button onClick={() => setIsRegular(!isRegular)} className={cn("w-14 h-8 rounded-full relative transition-colors duration-300 cursor-pointer", isRegular ? "bg-primary" : "bg-surface-container-highest")}>
                  <motion.div animate={{ x: isRegular ? 24 : 4 }} className="absolute top-1 w-6 h-6 bg-white rounded-full shadow-sm" />
                </button>
              </div>
              <p className="text-sm text-on-surface-variant ml-12">Regular cycles typically vary by no more than 2-3 days each month.</p>
            </GlassPanel>

            <GlassPanel initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.4 }}>
              <div className="flex items-center gap-3 mb-6">
                <div className="bg-secondary-fixed p-2 rounded-xl"><Ruler className="text-secondary w-6 h-6" /></div>
                <h2 className="font-display text-2xl text-on-surface">Average cycle length</h2>
              </div>
              <div className="space-y-6">
                <div className="flex justify-between text-on-surface-variant font-semibold">
                  <span>21 days</span>
                  <span className="text-primary text-2xl">{cycleLength} days</span>
                  <span>35 days</span>
                </div>
                <input type="range" min="21" max="35" value={cycleLength} onChange={(e) => setCycleLength(parseInt(e.target.value))} className="w-full h-2 bg-surface-container-highest rounded-full appearance-none cursor-pointer accent-primary" />
              </div>
            </GlassPanel>
          </div>

          <div className="md:col-span-5 flex flex-col gap-6">
            <GlassPanel initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.5 }} className="bg-gradient-to-br from-white/80 to-secondary-fixed/30">
              <div className="flex items-center gap-3 mb-4">
                <div className="bg-primary-fixed p-2 rounded-xl"><Bell className="text-primary w-6 h-6 fill-primary" /></div>
                <h2 className="font-display text-2xl text-on-surface">Reminders</h2>
              </div>
              <p className="text-on-surface-variant mb-6">Get a gentle nudge before your next cycle starts.</p>
              <div className="space-y-3">
                {[1, 2, 3].map((days) => (
                  <button
                    key={days}
                    type="button"
                    onClick={() => toggleReminder(days)}
                    className={`flex items-center justify-between p-4 rounded-2xl cursor-pointer border transition-all w-full ${
                      reminderDays.includes(days)
                        ? 'bg-primary-fixed/30 border-primary/30'
                        : 'bg-white/60 border-transparent hover:border-primary/20'
                    }`}
                  >
                    <span className="font-semibold text-on-surface">{days} day{days > 1 ? 's' : ''} before</span>
                    <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center transition-colors ${
                      reminderDays.includes(days) ? 'border-primary bg-primary' : 'border-primary-fixed-dim'
                    }`}>
                      {reminderDays.includes(days) && <div className="w-3 h-3 bg-white rounded-full" />}
                    </div>
                  </button>
                ))}
              </div>
            </GlassPanel>
          </div>
        </div>

        <footer className="mt-12 flex flex-col items-center gap-4">
          <button onClick={handleComplete} disabled={saving} className="w-full md:w-auto px-16 py-5 bg-gradient-to-r from-primary to-secondary text-white font-display text-xl rounded-full shadow-xl shadow-primary/20 hover:scale-[1.05] active:scale-95 transition-all flex items-center justify-center gap-3 cursor-pointer disabled:opacity-50">
            {saving ? 'Saving...' : 'Complete Setup'}
            <ArrowRight className="w-6 h-6" />
          </button>
          <p className="text-on-surface-variant text-sm">You can update these settings anytime in your profile.</p>
        </footer>
      </main>

      <div className="fixed top-20 right-[-10%] w-96 h-96 bg-primary/10 rounded-full blur-[120px] -z-10" />
      <div className="fixed bottom-10 left-[-10%] w-[500px] h-[500px] bg-tertiary/10 rounded-full blur-[150px] -z-10" />
    </div>
  );
}
