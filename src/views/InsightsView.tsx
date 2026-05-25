import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { api, cycleEngine, CycleLog } from '@/src/api/client';
import {
  BarChart, Bar, LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid
} from 'recharts';
import { TrendingUp, Activity, Award } from 'lucide-react';

// Custom tooltip styles
const TooltipStyle = {
  contentStyle: {
    background: '#1e1535',
    border: '1px solid rgba(255,255,255,0.1)',
    borderRadius: 12,
    color: '#fce7f3',
    fontSize: 12,
  },
  labelStyle: { color: 'rgba(252,231,243,0.6)' },
  cursor: { fill: 'rgba(255,255,255,0.04)' },
};

function StatCard({ icon, label, value, sub, color }: { icon: React.ReactNode; label: string; value: string; sub?: string; color: string }) {
  return (
    <div className="card p-5 space-y-3" style={{ background: 'var(--color-surface-elevated)', borderColor: `${color}30` }}>
      <div className="flex items-center gap-2">
        <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: `${color}20` }}>
          {icon}
        </div>
        <span className="text-xs font-semibold uppercase tracking-widest" style={{ color: 'var(--color-muted)' }}>{label}</span>
      </div>
      <div className="font-display text-3xl font-black" style={{ color }}>{value}</div>
      {sub && <p className="text-xs" style={{ color: 'var(--color-muted)' }}>{sub}</p>}
    </div>
  );
}

// Gauge Component
function RegularityGauge({ score, label }: { score: number; label: string }) {
  const r = 52;
  const circ = 2 * Math.PI * r;
  const arc = circ * 0.75; // 3/4 arc
  const filled = arc * (score / 100);

  return (
    <div className="card p-5 space-y-2 text-center" style={{ background: 'var(--color-surface-elevated)', borderColor: 'rgba(168,85,247,0.3)' }}>
      <div className="flex items-center gap-2">
        <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: 'rgba(168,85,247,0.2)' }}>
          <Award size={16} style={{ color: 'var(--color-secondary)' }} />
        </div>
        <span className="text-xs font-semibold uppercase tracking-widest" style={{ color: 'var(--color-muted)' }}>Regularity</span>
      </div>
      <div className="flex items-center justify-center">
        <svg width={120} height={80} viewBox="0 0 120 80">
          <circle cx={60} cy={70} r={r} fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth={14}
            strokeDasharray={`${arc} ${circ - arc}`} strokeDashoffset={circ * 0.875}
            strokeLinecap="round"
          />
          <motion.circle cx={60} cy={70} r={r} fill="none" stroke="#a855f7" strokeWidth={14}
            strokeDasharray={`${filled} ${circ - filled}`} strokeDashoffset={circ * 0.875}
            strokeLinecap="round"
            initial={{ strokeDasharray: `0 ${circ}` }}
            animate={{ strokeDasharray: `${filled} ${circ - filled}` }}
            transition={{ duration: 1.5, ease: 'easeOut' }}
            style={{ filter: 'drop-shadow(0 0 6px #a855f780)' }}
          />
          <text x={60} y={65} textAnchor="middle" fontSize={18} fontWeight={900} fill="#a855f7">{score}%</text>
        </svg>
      </div>
      <p className="text-sm font-bold" style={{ color: 'var(--color-secondary)' }}>{label}</p>
    </div>
  );
}

export function InsightsView() {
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

  const avgCycle = cycleEngine.getAverageCycleLength(cycles);
  const regularity = cycleEngine.getRegularityScore(cycles);
  const periodCycles = cycles.filter(c => c.isPeriodDay);
  const cycleCount = new Set(periodCycles.map(c => c.startDate)).size;

  // Cycle length trend data
  const starts = [...new Set(periodCycles.map(c => c.startDate))]
    .sort()
    .map(d => {
      const [y, m, day] = d.split('-').map(Number);
      return new Date(y, m - 1, day);
    });

  const cycleLengthData = starts.slice(1).map((d, i) => {
    const prev = starts[i];
    const diff = Math.round((d.getTime() - prev.getTime()) / 86400000);
    return {
      name: d.toLocaleDateString('en-US', { month: 'short', year: '2-digit' }),
      days: diff,
    };
  });

  // Flow data
  const flowMap: Record<string, number> = {};
  periodCycles.forEach(c => {
    flowMap[c.flow] = (flowMap[c.flow] || 0) + 1;
  });
  const flowData = Object.entries(flowMap).map(([flow, count]) => ({ flow, count }));

  // Symptom frequency
  const symptomMap: Record<string, number> = {};
  cycles.forEach(c => {
    c.symptoms?.forEach(s => {
      symptomMap[s] = (symptomMap[s] || 0) + 1;
    });
  });
  const symptomData = Object.entries(symptomMap)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 8)
    .map(([name, count]) => ({ name, count }));

  // BBT data
  const bbtData = cycles
    .filter(c => c.bbt && c.date)
    .sort((a, b) => a.date.localeCompare(b.date))
    .map(c => ({
      name: new Date(c.date + 'T00:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
      bbt: c.bbt,
    }));

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-center space-y-3">
          <div className="w-12 h-12 mx-auto animate-spin" style={{ border: '4px solid rgba(232,121,160,0.2)', borderTopColor: 'var(--color-primary)', borderRadius: '50%' }} />
          <p style={{ color: 'var(--color-muted)' }}>Crunching your data…</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-7 pb-8">
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="font-display text-3xl font-bold" style={{ color: 'var(--color-on-surface)' }}>Insights</h1>
        <p className="text-sm mt-0.5" style={{ color: 'var(--color-muted)' }}>Your cycle patterns and trends</p>
      </motion.div>

      {/* Stat Cards */}
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
        className="grid grid-cols-1 sm:grid-cols-3 gap-4"
      >
        <StatCard
          icon={<TrendingUp size={16} style={{ color: '#e879a0' }} />}
          label="Avg Cycle"
          value={`${avgCycle}d`}
          sub="Based on your history"
          color="#e879a0"
        />
        <RegularityGauge score={regularity.score} label={regularity.label} />
        <StatCard
          icon={<Activity size={16} style={{ color: '#38bdf8' }} />}
          label="Cycles Tracked"
          value={String(cycleCount)}
          sub={cycleCount < 3 ? 'Keep logging for more insights!' : 'Great tracking streak!'}
          color="#38bdf8"
        />
      </motion.div>

      {/* Empty state */}
      {cycles.length < 2 && (
        <div className="card p-10 text-center space-y-4" style={{ background: 'var(--color-surface-elevated)' }}>
          <span className="text-5xl">📊</span>
          <h3 className="font-display text-xl font-bold" style={{ color: 'var(--color-on-surface)' }}>Not enough data yet</h3>
          <p className="text-sm" style={{ color: 'var(--color-muted)' }}>Log at least 2 cycles to see charts and patterns.</p>
        </div>
      )}

      {/* Cycle Length Trend */}
      {cycleLengthData.length > 0 && (
        <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
          className="card p-6 space-y-4" style={{ background: 'var(--color-surface-elevated)' }}
        >
          <h2 className="font-display text-lg font-bold" style={{ color: 'var(--color-on-surface)' }}>📈 Cycle Length Trend</h2>
          <ResponsiveContainer width="100%" height={180}>
            <LineChart data={cycleLengthData}>
              <CartesianGrid stroke="rgba(255,255,255,0.04)" vertical={false} />
              <XAxis dataKey="name" tick={{ fill: 'rgba(252,231,243,0.5)', fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis domain={['auto', 'auto']} tick={{ fill: 'rgba(252,231,243,0.5)', fontSize: 11 }} axisLine={false} tickLine={false} width={28} />
              <Tooltip {...TooltipStyle} formatter={(v: unknown) => [`${v} days`, 'Cycle Length']} />
              <Line type="monotone" dataKey="days" stroke="#e879a0" strokeWidth={2.5} dot={{ fill: '#e879a0', r: 4 }} activeDot={{ r: 6 }} />
            </LineChart>
          </ResponsiveContainer>
        </motion.div>
      )}

      {/* Flow Intensity */}
      {flowData.length > 0 && (
        <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}
          className="card p-6 space-y-4" style={{ background: 'var(--color-surface-elevated)' }}
        >
          <h2 className="font-display text-lg font-bold" style={{ color: 'var(--color-on-surface)' }}>🩸 Flow Intensity</h2>
          <ResponsiveContainer width="100%" height={160}>
            <BarChart data={flowData} barSize={40}>
              <CartesianGrid stroke="rgba(255,255,255,0.04)" vertical={false} />
              <XAxis dataKey="flow" tick={{ fill: 'rgba(252,231,243,0.5)', fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: 'rgba(252,231,243,0.5)', fontSize: 11 }} axisLine={false} tickLine={false} width={25} />
              <Tooltip {...TooltipStyle} formatter={(v: unknown) => [`${v} times`, 'Logged']} />
              <Bar dataKey="count" fill="#e879a0" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </motion.div>
      )}

      {/* Top Symptoms */}
      {symptomData.length > 0 && (
        <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}
          className="card p-6 space-y-4" style={{ background: 'var(--color-surface-elevated)' }}
        >
          <h2 className="font-display text-lg font-bold" style={{ color: 'var(--color-on-surface)' }}>⚡ Most Common Symptoms</h2>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={symptomData} layout="vertical" barSize={18}>
              <CartesianGrid stroke="rgba(255,255,255,0.04)" horizontal={false} />
              <XAxis type="number" tick={{ fill: 'rgba(252,231,243,0.5)', fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis type="category" dataKey="name" tick={{ fill: 'rgba(252,231,243,0.6)', fontSize: 11 }} axisLine={false} tickLine={false} width={80} />
              <Tooltip {...TooltipStyle} formatter={(v: unknown) => [`${v} times`, 'Logged']} />
              <Bar dataKey="count" fill="#a855f7" radius={[0, 8, 8, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </motion.div>
      )}

      {/* BBT Chart */}
      {bbtData.length > 1 && (
        <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}
          className="card p-6 space-y-4" style={{ background: 'var(--color-surface-elevated)' }}
        >
          <h2 className="font-display text-lg font-bold" style={{ color: 'var(--color-on-surface)' }}>🌡️ Basal Body Temperature</h2>
          <ResponsiveContainer width="100%" height={180}>
            <LineChart data={bbtData}>
              <CartesianGrid stroke="rgba(255,255,255,0.04)" vertical={false} />
              <XAxis dataKey="name" tick={{ fill: 'rgba(252,231,243,0.5)', fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis domain={['auto', 'auto']} tick={{ fill: 'rgba(252,231,243,0.5)', fontSize: 11 }} axisLine={false} tickLine={false} width={40} />
              <Tooltip {...TooltipStyle} formatter={(v: unknown) => [`${v}°C`, 'BBT']} />
              <Line type="monotone" dataKey="bbt" stroke="#38bdf8" strokeWidth={2} dot={{ fill: '#38bdf8', r: 3 }} />
            </LineChart>
          </ResponsiveContainer>
        </motion.div>
      )}
    </div>
  );
}
