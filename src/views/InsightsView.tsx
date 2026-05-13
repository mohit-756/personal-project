import { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { GlassPanel } from '@/src/components/GlassPanel';
import { api, CycleData } from '@/src/api/client';
import { format, parseISO, differenceInDays, addDays } from 'date-fns';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, LineChart, Line, CartesianGrid } from 'recharts';
import { Sparkles, TrendingUp, Activity } from 'lucide-react';

export function InsightsView() {
  const [cycles, setCycles] = useState<CycleData[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.getCycles().then(data => { setCycles(data); setLoading(false); }).catch(() => setLoading(false));
  }, []);

  const sorted = [...cycles].sort((a, b) => new Date(a.startDate).getTime() - new Date(b.startDate).getTime());

  const cycleLengths: number[] = [];
  for (let i = 1; i < sorted.length; i++) {
    const diff = differenceInDays(parseISO(sorted[i].startDate), parseISO(sorted[i - 1].startDate));
    if (diff > 0 && diff < 60) cycleLengths.push(diff);
  }

  const avgCycleLength = cycleLengths.length > 0
    ? Math.round(cycleLengths.reduce((a, b) => a + b, 0) / cycleLengths.length)
    : 28;

  const lastCycle = sorted[sorted.length - 1];
  const nextPrediction = lastCycle ? addDays(parseISO(lastCycle.startDate), avgCycleLength) : null;

  const flowCounts = { light: 0, medium: 0, heavy: 0 };
  cycles.forEach(c => { flowCounts[c.flow]++; });

  const cycleChartData = cycleLengths.map((len, i) => ({
    name: `Cycle ${i + 1}`,
    length: len,
  }));

  const regularity = cycleLengths.length > 1
    ? Math.round(Math.sqrt(cycleLengths.reduce((sum, val) => sum + Math.pow(val - avgCycleLength, 2), 0) / cycleLengths.length))
    : null;

  const regularityLabel = regularity === null ? 'N/A'
    : regularity <= 2 ? 'Very Regular'
    : regularity <= 5 ? 'Regular'
    : 'Irregular';

  if (loading) return <div className="flex items-center justify-center h-64 text-on-surface-variant">Loading...</div>;

  return (
    <div className="flex-1 w-full max-w-7xl mx-auto space-y-8 pb-20">
      <header>
        <motion.h2 initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="font-display text-4xl text-on-surface mb-2">
          Cycle Insights
        </motion.h2>
        <p className="text-on-surface-variant text-lg">Understand your cycle patterns at a glance.</p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <GlassPanel className="p-6 text-center">
          <TrendingUp className="mx-auto text-primary mb-3" size={32} />
          <p className="text-sm text-on-surface-variant font-semibold">Avg Cycle Length</p>
          <p className="font-display text-4xl text-primary mt-1">{avgCycleLength} <span className="text-lg text-on-surface-variant">days</span></p>
        </GlassPanel>
        <GlassPanel className="p-6 text-center">
          <Sparkles className="mx-auto text-secondary mb-3" size={32} />
          <p className="text-sm text-on-surface-variant font-semibold">Regularity</p>
          <p className="font-display text-4xl text-secondary mt-1">{regularityLabel}</p>
          {regularity !== null && <p className="text-xs text-on-surface-variant mt-1">±{regularity} days variance</p>}
        </GlassPanel>
        <GlassPanel className="p-6 text-center">
          <Activity className="mx-auto text-tertiary mb-3" size={32} />
          <p className="text-sm text-on-surface-variant font-semibold">Next Predicted</p>
          <p className="font-display text-2xl text-tertiary mt-1">{nextPrediction ? format(nextPrediction, 'MMM d, yyyy') : 'Log more data'}</p>
        </GlassPanel>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {cycleChartData.length > 1 ? (
          <GlassPanel className="p-8">
            <h3 className="font-display text-2xl text-on-surface mb-6">Cycle Length Trend</h3>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={cycleChartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e2e4" />
                <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#524343' }} />
                <YAxis tick={{ fontSize: 12, fill: '#524343' }} domain={[21, 35]} />
                <Tooltip />
                <Line type="monotone" dataKey="length" stroke="#874f4f" strokeWidth={3} dot={{ fill: '#874f4f', r: 6 }} />
              </LineChart>
            </ResponsiveContainer>
          </GlassPanel>
        ) : (
          <GlassPanel className="p-8 flex items-center justify-center text-center">
            <div>
              <TrendingUp className="mx-auto text-primary/30 mb-4" size={48} />
              <p className="text-on-surface-variant">Need at least 2 cycles to show trends.</p>
            </div>
          </GlassPanel>
        )}

        {Object.values(flowCounts).some(c => c > 0) ? (
          <GlassPanel className="p-8">
            <h3 className="font-display text-2xl text-on-surface mb-6">Flow Distribution</h3>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={[
                { name: 'Light', count: flowCounts.light },
                { name: 'Medium', count: flowCounts.medium },
                { name: 'Heavy', count: flowCounts.heavy },
              ]}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e2e4" />
                <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#524343' }} />
                <YAxis tick={{ fontSize: 12, fill: '#524343' }} />
                <Tooltip />
                <Bar dataKey="count" fill="#e8a2a2" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </GlassPanel>
        ) : (
          <GlassPanel className="p-8 flex items-center justify-center text-center">
            <div>
              <Activity className="mx-auto text-primary/30 mb-4" size={48} />
              <p className="text-on-surface-variant">Log cycles to see flow distribution.</p>
            </div>
          </GlassPanel>
        )}
      </div>

      {cycles.length === 0 && (
        <GlassPanel className="p-12 text-center">
          <Sparkles className="mx-auto text-primary/30 mb-4" size={64} />
          <p className="text-on-surface-variant text-xl font-semibold">Start logging to unlock insights!</p>
          <p className="text-on-surface-variant/60 mt-2">Track your periods and CycleFlow will show you beautiful charts and predictions.</p>
        </GlassPanel>
      )}
    </div>
  );
}
