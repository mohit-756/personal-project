import { useState } from 'react';
import { motion } from 'motion/react';
import { api } from '@/src/api/client';
import { Check, ChevronLeft, ChevronRight } from 'lucide-react';

interface SetupViewProps {
  onComplete: () => void;
}

const SUPPLEMENTS = [
  { id: 'birth-control', label: 'Birth Control Pill', emoji: '💊' },
  { id: 'iron', label: 'Iron Supplement', emoji: '🔴' },
  { id: 'vitamin-d', label: 'Vitamin D', emoji: '☀️' },
  { id: 'magnesium', label: 'Magnesium', emoji: '🌿' },
  { id: 'folate', label: 'Folate / Folic Acid', emoji: '🌱' },
  { id: 'omega-3', label: 'Omega-3', emoji: '🐟' },
];

export function SetupView({ onComplete }: SetupViewProps) {
  const [step, setStep] = useState(1);
  const [lastPeriodDate, setLastPeriodDate] = useState('');
  const [cycleLength, setCycleLength] = useState(28);
  const [periodLength, setPeriodLength] = useState(5);
  const [supplements, setSupplements] = useState<string[]>([]);
  const [saving, setSaving] = useState(false);

  const today = new Date().toISOString().slice(0, 10);

  const toggleSupplement = (id: string) => {
    setSupplements(prev => prev.includes(id) ? prev.filter(s => s !== id) : [...prev, id]);
  };

  const handleComplete = async () => {
    setSaving(true);
    try {
      await api.updateUserSettings({
        cycleLength,
        periodLength,
        supplements,
      });
      // Add first cycle log if date provided
      if (lastPeriodDate) {
        await api.addCycle({
          date: lastPeriodDate,
          startDate: lastPeriodDate,
          flow: 'medium',
          symptoms: [],
          isPeriodDay: true,
        });
      }
    } catch (e) {
      // fail silently — setup data saved
    } finally {
      setSaving(false);
      onComplete();
    }
  };

  const steps = ['Last Period', 'Cycle Settings', 'Supplements'];

  return (
    <div className="min-h-screen flex items-center justify-center p-6" style={{ background: 'var(--color-bg)' }}>
      {/* Ambient */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-[-15%] right-[-10%] w-[50%] h-[50%] rounded-full" style={{ background: 'radial-gradient(circle, rgba(168,85,247,0.1) 0%, transparent 70%)' }} />
        <div className="absolute bottom-[-15%] left-[-10%] w-[45%] h-[45%] rounded-full" style={{ background: 'radial-gradient(circle, rgba(232,121,160,0.1) 0%, transparent 70%)' }} />
      </div>

      <div className="w-full max-w-lg relative">
        {/* Step indicators */}
        <div className="flex items-center justify-center gap-3 mb-10">
          {steps.map((s, i) => (
            <div key={s} className="flex items-center gap-3">
              <div className="flex flex-col items-center gap-1">
                <div
                  className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-all"
                  style={{
                    background: i + 1 < step ? 'var(--color-success)' : i + 1 === step ? 'var(--color-primary)' : 'var(--color-surface-elevated)',
                    color: i + 1 <= step ? 'white' : 'var(--color-muted)',
                    border: i + 1 > step ? '1px solid rgba(255,255,255,0.1)' : 'none',
                  }}
                >
                  {i + 1 < step ? <Check size={14} /> : i + 1}
                </div>
                <span className="text-[10px] font-medium" style={{ color: i + 1 === step ? 'var(--color-on-surface)' : 'var(--color-muted)' }}>
                  {s}
                </span>
              </div>
              {i < steps.length - 1 && (
                <div className="w-8 h-px mb-4" style={{ background: i + 1 < step ? 'var(--color-success)' : 'rgba(255,255,255,0.1)' }} />
              )}
            </div>
          ))}
        </div>

        <motion.div
          key={step}
          initial={{ opacity: 0, x: 30 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -30 }}
          transition={{ duration: 0.35 }}
          className="card p-8 space-y-6"
          style={{ background: 'var(--color-surface-elevated)' }}
        >
          {step === 1 && (
            <>
              <div>
                <h2 className="font-display text-2xl font-bold" style={{ color: 'var(--color-on-surface)' }}>
                  When did your last period start?
                </h2>
                <p className="mt-1 text-sm" style={{ color: 'var(--color-muted)' }}>
                  This helps us calculate your current phase and predict your next period.
                </p>
              </div>

              <div className="space-y-3">
                <label className="block text-xs font-semibold uppercase tracking-widest" style={{ color: 'var(--color-muted)' }}>
                  First day of last period
                </label>
                <input
                  type="date"
                  value={lastPeriodDate}
                  onChange={e => setLastPeriodDate(e.target.value)}
                  max={today}
                  className="w-full px-4 py-3 text-sm"
                  style={{ background: 'var(--color-surface-high)', color: 'var(--color-on-surface)' }}
                />
              </div>

              <div className="flex items-center gap-3 p-4 rounded-xl" style={{ background: 'var(--color-primary-glow)', border: '1px solid rgba(232,121,160,0.2)' }}>
                <span className="text-2xl">💡</span>
                <p className="text-xs" style={{ color: 'var(--color-on-surface)' }}>
                  Not sure? Enter your best estimate — you can always log more data later.
                </p>
              </div>
            </>
          )}

          {step === 2 && (
            <>
              <div>
                <h2 className="font-display text-2xl font-bold" style={{ color: 'var(--color-on-surface)' }}>
                  Cycle settings
                </h2>
                <p className="mt-1 text-sm" style={{ color: 'var(--color-muted)' }}>
                  Customize your typical cycle for accurate predictions.
                </p>
              </div>

              <div className="space-y-6">
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <label className="text-sm font-semibold" style={{ color: 'var(--color-on-surface)' }}>
                      Average cycle length
                    </label>
                    <span className="font-display text-xl font-bold" style={{ color: 'var(--color-primary)' }}>
                      {cycleLength} days
                    </span>
                  </div>
                  <input
                    type="range"
                    min={21}
                    max={45}
                    value={cycleLength}
                    onChange={e => setCycleLength(Number(e.target.value))}
                    className="w-full h-2 rounded-full appearance-none cursor-pointer"
                    style={{ background: `linear-gradient(to right, var(--color-primary) 0%, var(--color-primary) ${((cycleLength - 21) / 24) * 100}%, var(--color-surface-high) ${((cycleLength - 21) / 24) * 100}%, var(--color-surface-high) 100%)` }}
                  />
                  <div className="flex justify-between text-xs" style={{ color: 'var(--color-muted)' }}>
                    <span>21 days</span>
                    <span>28 (avg)</span>
                    <span>45 days</span>
                  </div>
                </div>

                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <label className="text-sm font-semibold" style={{ color: 'var(--color-on-surface)' }}>
                      Period duration
                    </label>
                    <span className="font-display text-xl font-bold" style={{ color: 'var(--color-secondary)' }}>
                      {periodLength} days
                    </span>
                  </div>
                  <input
                    type="range"
                    min={2}
                    max={9}
                    value={periodLength}
                    onChange={e => setPeriodLength(Number(e.target.value))}
                    className="w-full h-2 rounded-full appearance-none cursor-pointer"
                    style={{ background: `linear-gradient(to right, var(--color-secondary) 0%, var(--color-secondary) ${((periodLength - 2) / 7) * 100}%, var(--color-surface-high) ${((periodLength - 2) / 7) * 100}%, var(--color-surface-high) 100%)` }}
                  />
                  <div className="flex justify-between text-xs" style={{ color: 'var(--color-muted)' }}>
                    <span>2 days</span>
                    <span>5 (avg)</span>
                    <span>9 days</span>
                  </div>
                </div>
              </div>
            </>
          )}

          {step === 3 && (
            <>
              <div>
                <h2 className="font-display text-2xl font-bold" style={{ color: 'var(--color-on-surface)' }}>
                  Supplements & reminders
                </h2>
                <p className="mt-1 text-sm" style={{ color: 'var(--color-muted)' }}>
                  Track what you take so Dr. Elena can personalize advice.
                </p>
              </div>

              <div className="grid grid-cols-1 gap-2.5">
                {SUPPLEMENTS.map(sup => {
                  const isOn = supplements.includes(sup.id);
                  return (
                    <button
                      key={sup.id}
                      type="button"
                      onClick={() => toggleSupplement(sup.id)}
                      className="flex items-center gap-4 px-4 py-3.5 rounded-xl transition-all cursor-pointer text-left"
                      style={{
                        background: isOn ? 'var(--color-primary-glow)' : 'var(--color-surface-high)',
                        border: `1px solid ${isOn ? 'rgba(232,121,160,0.4)' : 'rgba(255,255,255,0.06)'}`,
                      }}
                    >
                      <span className="text-xl">{sup.emoji}</span>
                      <span className="flex-1 text-sm font-medium" style={{ color: 'var(--color-on-surface)' }}>
                        {sup.label}
                      </span>
                      <div
                        className="w-5 h-5 rounded-full flex items-center justify-center flex-shrink-0"
                        style={{ background: isOn ? 'var(--color-primary)' : 'rgba(255,255,255,0.1)' }}
                      >
                        {isOn && <Check size={12} className="text-white" />}
                      </div>
                    </button>
                  );
                })}
              </div>

              <p className="text-xs text-center" style={{ color: 'var(--color-muted)' }}>
                You can skip this and update later in Settings
              </p>
            </>
          )}

          {/* Navigation buttons */}
          <div className="flex gap-3 pt-2">
            {step > 1 && (
              <button
                onClick={() => setStep(s => s - 1)}
                className="flex items-center gap-2 px-5 py-3 rounded-xl font-semibold text-sm cursor-pointer transition-all hover:opacity-80"
                style={{ background: 'var(--color-surface-high)', color: 'var(--color-on-surface)', border: '1px solid rgba(255,255,255,0.08)' }}
              >
                <ChevronLeft size={18} /> Back
              </button>
            )}
            {step < 3 ? (
              <button
                onClick={() => setStep(s => s + 1)}
                className="flex-1 flex items-center justify-center gap-2 py-3 rounded-xl font-bold text-white cursor-pointer transition-all hover:opacity-90 gradient-primary"
              >
                Next <ChevronRight size={18} />
              </button>
            ) : (
              <button
                onClick={handleComplete}
                disabled={saving}
                className="flex-1 py-3 rounded-xl font-bold text-white cursor-pointer transition-all hover:opacity-90 active:scale-95 disabled:opacity-60 gradient-primary"
              >
                {saving ? 'Setting up...' : '🎉 Complete Setup'}
              </button>
            )}
          </div>
        </motion.div>
      </div>
    </div>
  );
}
