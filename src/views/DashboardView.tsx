import { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { api, cycleEngine, CycleLog } from '@/src/api/client';
import { Droplets, Calendar, Wind, Heart, TrendingUp, Zap, Moon } from 'lucide-react';

// ─── Animated Cycle Ring ─────────────────────────────────────
interface CycleRingProps {
  dayOfCycle: number;
  cycleLength: number;
  phase: string;
  phaseColor: string;
  phaseEmoji: string;
}

function CycleRing({ dayOfCycle, cycleLength, phase, phaseColor, phaseEmoji }: CycleRingProps) {
  const size = 280;
  const cx = size / 2;
  const cy = size / 2;
  const r = 110;
  const circumference = 2 * Math.PI * r;
  const progress = dayOfCycle / cycleLength;
  const dash = circumference * progress;

  return (
    <div className="relative flex items-center justify-center" style={{ width: size, height: size }}>
      <div className="absolute inset-0 rounded-full" style={{ boxShadow: `0 0 80px ${phaseColor}30, 0 0 160px ${phaseColor}10` }} />
      <svg width={size} height={size} className="absolute inset-0 -rotate-90">
        <circle cx={cx} cy={cy} r={r} fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth={22} />
        <circle cx={cx} cy={cy} r={r - 5} fill="none" stroke="rgba(255,255,255,0.02)" strokeWidth={6} />
        <motion.circle
          cx={cx} cy={cy} r={r}
          fill="none"
          stroke={phaseColor}
          strokeWidth={22}
          strokeDasharray={`${dash} ${circumference - dash}`}
          strokeDashoffset={0}
          strokeLinecap="round"
          initial={{ strokeDasharray: `0 ${circumference}` }}
          animate={{ strokeDasharray: `${dash} ${circumference - dash}` }}
          transition={{ duration: 1.5, ease: 'easeOut' }}
          style={{ filter: `drop-shadow(0 0 10px ${phaseColor}80)` }}
        />
      </svg>

      <div className="relative flex flex-col items-center gap-1 text-center">
        <span className="text-4xl">{phaseEmoji}</span>
        <div className="font-display text-5xl font-black" style={{ color: phaseColor }}>
          {dayOfCycle}
        </div>
        <div className="text-xs font-semibold uppercase tracking-widest" style={{ color: 'var(--color-muted)' }}>
          Day of Cycle
        </div>
        <div className="mt-1 text-sm font-bold px-3 py-1 rounded-full" style={{ background: `${phaseColor}20`, color: phaseColor, border: `1px solid ${phaseColor}40` }}>
          {phase} Phase
        </div>
      </div>
    </div>
  );
}

// ─── Water Tracker ───────────────────────────────────────────
function WaterTracker() {
  const [glasses, setGlasses] = useState(() => {
    const saved = localStorage.getItem('_cf_water_' + new Date().toDateString());
    return saved ? Number(saved) : 0;
  });

  const fill = (n: number) => {
    const val = glasses === n ? n - 1 : n;
    setGlasses(val);
    localStorage.setItem('_cf_water_' + new Date().toDateString(), String(val));
  };

  return (
    <div className="card p-5 space-y-3" style={{ background: 'var(--color-surface-elevated)' }}>
      <div className="flex items-center gap-2">
        <Droplets size={18} style={{ color: 'var(--color-tertiary)' }} />
        <span className="font-semibold text-sm" style={{ color: 'var(--color-on-surface)' }}>Hydration</span>
        <span className="ml-auto text-xs font-bold" style={{ color: 'var(--color-tertiary)' }}>{glasses}/8 glasses</span>
      </div>
      <div className="flex gap-1.5 flex-wrap">
        {Array.from({ length: 8 }, (_, i) => (
          <button
            key={i}
            onClick={() => fill(i + 1)}
            className="w-8 h-8 rounded-lg transition-all cursor-pointer flex items-center justify-center text-base"
            style={{
              background: i < glasses ? 'rgba(56,189,248,0.2)' : 'var(--color-surface-high)',
              border: `1px solid ${i < glasses ? 'rgba(56,189,248,0.5)' : 'rgba(255,255,255,0.06)'}`,
            }}
          >
            {i < glasses ? '💧' : '○'}
          </button>
        ))}
      </div>
    </div>
  );
}

// ─── Phase Tip ───────────────────────────────────────────────
const PHASE_TIPS: Record<string, { tip: string; icon: string }> = {
  Menstrual: { tip: 'Focus on rest and warmth. Try gentle yoga, ginger tea, and iron-rich foods like lentils and spinach.', icon: '🌹' },
  Follicular: { tip: 'Energy is rising! Great time for new projects, social plans, and high-intensity workouts.', icon: '🌱' },
  Ovulatory: { tip: 'Peak confidence and energy! Tackle challenging tasks, enjoy social events, and fuel with fresh foods.', icon: '☀️' },
  Luteal: { tip: 'Wind down gently. Eat complex carbs to stabilize mood, and prioritize sleep for hormone balance.', icon: '🍂' },
  'Late Luteal': { tip: 'PMS zone. Be extra kind to yourself. Magnesium supplements, warm baths, and slow walks help.', icon: '🌛' },
  Unknown: { tip: 'Start logging your cycle to get personalized phase tips tailored just for you!', icon: '💫' },
};

// ─── Main Dashboard ──────────────────────────────────────────
export function DashboardView() {
  const [cycles, setCycles] = useState<CycleLog[]>([]);
  const [settings, setSettings] = useState({ cycleLength: 28, periodLength: 5 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      const [c, s] = await Promise.all([api.getCycles(), api.getUserSettings()]);
      setCycles(c);
      if (s) setSettings({ cycleLength: s.cycleLength, periodLength: s.periodLength });
      setLoading(false);
    })();
  }, []);

  const phase = cycleEngine.getCurrentPhase(cycles, settings.cycleLength);
  const nextPeriod = cycleEngine.getNextPeriodDate(cycles, settings.cycleLength);
  const fertile = cycleEngine.getFertileWindow(cycles, settings.cycleLength);
  const avgCycle = cycleEngine.getAverageCycleLength(cycles);

  const today = new Date();
  const todayStr = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;

  const upcomingDays = Array.from({ length: 5 }, (_, i) => {
    const d = new Date(today);
    d.setDate(today.getDate() + i);
    return d;
  });

  const formatDate = (d: Date | null) => {
    if (!d) return 'N/A';
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  };

  const daysUntil = (d: Date | null) => {
    if (!d) return null;
    const diff = Math.round((d.getTime() - today.getTime()) / 86400000);
    return diff;
  };

  const dayTypeColor = (type: string) => {
    const colors: Record<string, string> = {
      period: '#e879a0',
      fertile: '#38bdf8',
      ovulation: '#fb923c',
      pms: '#a855f7',
      regular: 'rgba(255,255,255,0.1)',
      future: 'rgba(255,255,255,0.05)',
    };
    return colors[type] || 'rgba(255,255,255,0.05)';
  };

  const phaseTip = PHASE_TIPS[phase.phase] || PHASE_TIPS.Unknown;

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-center space-y-3">
          <div className="w-12 h-12 rounded-full gradient-primary animate-spin mx-auto" style={{ borderRadius: '50%', border: '4px solid transparent', borderTopColor: 'var(--color-primary)' }} />
          <p style={{ color: 'var(--color-muted)' }}>Loading your cycle data…</p>
        </div>
      </div>
    );
  }

  const recentLogs = cycles.slice(0, 3);

  return (
    <div className="max-w-7xl mx-auto space-y-8 pb-8">
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-3xl font-bold" style={{ color: 'var(--color-on-surface)' }}>Your Dashboard</h1>
          <p className="text-sm mt-0.5" style={{ color: 'var(--color-muted)' }}>
            {today.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
          </p>
        </div>
        <div className="px-3 py-1.5 rounded-full text-xs font-bold flex items-center gap-1.5" style={{ background: `${phase.phaseColor}20`, color: phase.phaseColor, border: `1px solid ${phase.phaseColor}40` }}>
          {phase.phaseEmoji} {phase.phase}
        </div>
      </motion.div>

      {/* Hero Section */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
        {/* Cycle Ring */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8 }}
          className="lg:col-span-5 flex flex-col items-center gap-4"
        >
          {cycles.length > 0 ? (
            <>
              <CycleRing
                dayOfCycle={phase.day}
                cycleLength={settings.cycleLength}
                phase={phase.phase}
                phaseColor={phase.phaseColor}
                phaseEmoji={phase.phaseEmoji}
              />
              <p className="text-center text-sm max-w-xs" style={{ color: 'var(--color-muted)' }}>
                {phase.description}
              </p>
            </>
          ) : (
            <div className="card p-8 text-center space-y-4 w-full" style={{ background: 'var(--color-surface-elevated)' }}>
              <span className="text-5xl">🌸</span>
              <h3 className="font-display text-xl font-bold" style={{ color: 'var(--color-on-surface)' }}>Start your journey</h3>
              <p className="text-sm" style={{ color: 'var(--color-muted)' }}>Log your first period to unlock cycle predictions and phase insights.</p>
            </div>
          )}
        </motion.div>

        {/* Stats Grid */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.2 }}
          className="lg:col-span-7 grid grid-cols-2 gap-4"
        >
          {/* Next Period */}
          <div className="card p-5 space-y-2" style={{ background: 'var(--color-surface-elevated)', borderColor: 'rgba(232,121,160,0.2)' }}>
            <div className="flex items-center gap-2">
              <Moon size={16} style={{ color: '#e879a0' }} />
              <span className="text-xs font-semibold uppercase tracking-widest" style={{ color: 'var(--color-muted)' }}>Next Period</span>
            </div>
            <div className="font-display text-2xl font-black" style={{ color: '#e879a0' }}>
              {nextPeriod ? `${daysUntil(nextPeriod)} days` : '—'}
            </div>
            <div className="text-xs" style={{ color: 'var(--color-muted)' }}>{formatDate(nextPeriod)}</div>
          </div>

          {/* Fertile Window */}
          <div className="card p-5 space-y-2" style={{ background: 'var(--color-surface-elevated)', borderColor: 'rgba(56,189,248,0.2)' }}>
            <div className="flex items-center gap-2">
              <Wind size={16} style={{ color: 'var(--color-tertiary)' }} />
              <span className="text-xs font-semibold uppercase tracking-widest" style={{ color: 'var(--color-muted)' }}>Fertile Window</span>
            </div>
            <div className="font-display text-lg font-black" style={{ color: 'var(--color-tertiary)' }}>
              {fertile ? `${formatDate(fertile.start)}` : '—'}
            </div>
            <div className="text-xs" style={{ color: 'var(--color-muted)' }}>
              {fertile ? `to ${formatDate(fertile.end)}` : 'Log data to predict'}
            </div>
          </div>

          {/* Ovulation */}
          <div className="card p-5 space-y-2" style={{ background: 'var(--color-surface-elevated)', borderColor: 'rgba(251,146,60,0.2)' }}>
            <div className="flex items-center gap-2">
              <Zap size={16} style={{ color: 'var(--color-accent)' }} />
              <span className="text-xs font-semibold uppercase tracking-widest" style={{ color: 'var(--color-muted)' }}>Ovulation</span>
            </div>
            <div className="font-display text-2xl font-black" style={{ color: 'var(--color-accent)' }}>
              {fertile ? `${daysUntil(fertile.ovulation)}d` : '—'}
            </div>
            <div className="text-xs" style={{ color: 'var(--color-muted)' }}>{formatDate(fertile?.ovulation || null)}</div>
          </div>

          {/* Avg Cycle */}
          <div className="card p-5 space-y-2" style={{ background: 'var(--color-surface-elevated)', borderColor: 'rgba(168,85,247,0.2)' }}>
            <div className="flex items-center gap-2">
              <TrendingUp size={16} style={{ color: 'var(--color-secondary)' }} />
              <span className="text-xs font-semibold uppercase tracking-widest" style={{ color: 'var(--color-muted)' }}>Avg Cycle</span>
            </div>
            <div className="font-display text-2xl font-black" style={{ color: 'var(--color-secondary)' }}>
              {avgCycle} days
            </div>
            <div className="text-xs" style={{ color: 'var(--color-muted)' }}>
              {cycles.length >= 2 ? `Based on ${cycles.filter(c => c.isPeriodDay).length} cycles` : 'Need more data'}
            </div>
          </div>
        </motion.div>
      </div>

      {/* 5-day strip */}
      <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
        <h2 className="font-display text-lg font-bold mb-3" style={{ color: 'var(--color-on-surface)' }}>Upcoming Days</h2>
        <div className="flex gap-3 overflow-x-auto pb-1">
          {upcomingDays.map((d, i) => {
            const dtype = cycleEngine.getDayType(d, cycles, settings.cycleLength, settings.periodLength);
            const color = dayTypeColor(dtype);
            const isToday = i === 0;
            const dayStr = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
            return (
              <div
                key={dayStr}
                className="flex flex-col items-center gap-2 p-3 rounded-2xl min-w-[70px] transition-all"
                style={{
                  background: `${color}20`,
                  border: isToday ? '2px solid var(--color-on-surface)' : `1px solid ${color}50`,
                }}
              >
                <span className="text-xs font-semibold uppercase" style={{ color: 'var(--color-muted)' }}>
                  {d.toLocaleDateString('en-US', { weekday: 'short' })}
                </span>
                <span className="font-display text-xl font-bold" style={{ color: isToday ? 'var(--color-on-surface)' : color || 'var(--color-muted)' }}>
                  {d.getDate()}
                </span>
                <span className="text-[10px] font-medium capitalize" style={{ color }}>
                  {dtype === 'future' ? '' : dtype}
                </span>
              </div>
            );
          })}
        </div>
      </motion.div>

      {/* Today's Wellness */}
      <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}>
        <h2 className="font-display text-lg font-bold mb-3" style={{ color: 'var(--color-on-surface)' }}>Today's Wellness</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <WaterTracker />

          {/* Phase Tip */}
          <div className="card p-5 space-y-3" style={{ background: 'var(--color-surface-elevated)' }}>
            <div className="flex items-center gap-2">
              <Heart size={18} style={{ color: 'var(--color-primary)' }} />
              <span className="font-semibold text-sm" style={{ color: 'var(--color-on-surface)' }}>Dr. Elena's Tip</span>
            </div>
            <p className="text-xs leading-relaxed" style={{ color: 'var(--color-muted)' }}>
              {phaseTip.icon} {phaseTip.tip}
            </p>
          </div>

          {/* Quick Symptoms */}
          <div className="card p-5 space-y-3" style={{ background: 'var(--color-surface-elevated)' }}>
            <div className="flex items-center gap-2">
              <Calendar size={18} style={{ color: 'var(--color-secondary)' }} />
              <span className="font-semibold text-sm" style={{ color: 'var(--color-on-surface)' }}>Common Now</span>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {(phase.phase === 'Menstrual' ? ['⚡ Cramps', '😴 Fatigue', '🎈 Bloating']
                : phase.phase === 'Follicular' ? ['⚡ Energy', '😊 Happy', '🌱 Motivated']
                : phase.phase === 'Ovulatory' ? ['😎 Confident', '⚡ High Energy', '🌸 Social']
                : ['😤 Irritable', '🎈 Bloating', '🍩 Cravings']
              ).map(s => (
                <span key={s} className="text-xs px-2.5 py-1 rounded-full" style={{ background: 'var(--color-surface-high)', color: 'var(--color-muted)', border: '1px solid rgba(255,255,255,0.06)' }}>
                  {s}
                </span>
              ))}
            </div>
          </div>
        </div>
      </motion.div>

      {/* Recent Logs */}
      {recentLogs.length > 0 && (
        <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}>
          <h2 className="font-display text-lg font-bold mb-3" style={{ color: 'var(--color-on-surface)' }}>Recent Logs</h2>
          <div className="space-y-3">
            {recentLogs.map(log => (
              <div
                key={log.id}
                className="card flex items-center gap-4 px-5 py-4"
                style={{ background: 'var(--color-surface-elevated)' }}
              >
                <div className="w-10 h-10 rounded-xl flex items-center justify-center text-lg flex-shrink-0" style={{ background: 'rgba(232,121,160,0.15)' }}>
                  {log.mood || '🌸'}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-semibold" style={{ color: 'var(--color-on-surface)' }}>
                      {new Date(log.startDate + 'T00:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                    </span>
                    <span className="text-xs px-2 py-0.5 rounded-full capitalize font-medium" style={{ background: 'rgba(232,121,160,0.1)', color: 'var(--color-primary)' }}>
                      {log.flow}
                    </span>
                  </div>
                  <p className="text-xs mt-0.5 truncate" style={{ color: 'var(--color-muted)' }}>
                    {log.symptoms?.slice(0, 3).join(', ') || log.notes || 'No symptoms logged'}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      )}
    </div>
  );
}
