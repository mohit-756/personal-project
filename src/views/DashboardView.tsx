import { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { GlassPanel } from '@/src/components/GlassPanel';
import { api, CycleData } from '@/src/api/client';
import { format, differenceInDays, addDays, parseISO } from 'date-fns';
import { CalendarDays, Sparkles, Lightbulb, Bell, User, PlusCircle, Droplets, Activity } from 'lucide-react';

export function DashboardView() {
  const [cycles, setCycles] = useState<CycleData[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.getCycles().then(data => { setCycles(data); setLoading(false); }).catch(() => setLoading(false));
  }, []);

  const sorted = [...cycles].sort((a, b) => new Date(b.startDate).getTime() - new Date(a.startDate).getTime());
  const last = sorted[0];
  const prev = sorted[1];

  let cycleLength = 28;
  let nextPeriod: Date | null = null;
  let daysUntil = 0;
  let phase = 'Tracking';
  let phaseMsg = 'Log your first period to get insights.';

  if (last && prev) {
    const diff = differenceInDays(parseISO(last.startDate), parseISO(prev.startDate));
    if (diff > 0 && diff < 60) cycleLength = diff;
  }
  if (last) {
    nextPeriod = addDays(parseISO(last.startDate), cycleLength);
    daysUntil = differenceInDays(nextPeriod, new Date());
    if (daysUntil < 0) daysUntil = 0;
    const cycleDay = last.endDate
      ? differenceInDays(new Date(), parseISO(last.startDate)) + 1
      : differenceInDays(new Date(), parseISO(last.startDate)) + 1;
    if (cycleDay <= cycleLength) {
      const phaseDay = cycleDay % cycleLength;
      if (phaseDay <= 5) { phase = 'Menstrual'; phaseMsg = 'Take it easy. Rest and hydrate.'; }
      else if (phaseDay <= 13) { phase = 'Follicular'; phaseMsg = 'Energy rising. Great time to plan.'; }
      else if (phaseDay <= 16) { phase = 'Ovulation'; phaseMsg = 'Peak energy and confidence.'; }
      else { phase = 'Luteal'; phaseMsg = 'Focus on self-care and reflection.'; }
    }
  }

  let username = 'there';
  try {
    const userData = localStorage.getItem('user');
    if (userData) username = JSON.parse(userData).username || 'there';
  } catch {}


  if (loading) {
    return <div className="flex items-center justify-center h-64 text-on-surface-variant">Loading...</div>;
  }

  return (
    <div className="flex-1 w-full max-w-7xl mx-auto space-y-12 pb-20">
      <header className="flex justify-between items-center h-20">
        <motion.h2 initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} className="font-display text-3xl text-primary">
          Good morning, {username}
        </motion.h2>
        <div className="flex items-center gap-4">
          <button className="p-3 hover:bg-primary/5 rounded-full transition-colors text-on-surface-variant cursor-pointer"><Bell size={24} /></button>
          <button className="p-3 hover:bg-primary/5 rounded-full transition-colors text-on-surface-variant cursor-pointer"><User size={24} /></button>
        </div>
      </header>

      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        <div className="lg:col-span-7 flex flex-col items-center justify-center py-12 relative">
          <div className="relative w-80 h-80 md:w-[450px] md:h-[450px] flex items-center justify-center">
            <svg className="absolute inset-0 transform -rotate-90 w-full h-full">
              <circle cx="50%" cy="50%" r="42%" fill="transparent" stroke="currentColor" strokeWidth="28" className="text-surface-container-high" />
              <motion.circle
                initial={{ strokeDashoffset: 1000 }}
                animate={{ strokeDashoffset: last ? 650 : 1000 }}
                transition={{ duration: 1.5, ease: "easeOut" }}
                className="text-primary-container"
                cx="50%" cy="50%" r="42%" fill="transparent" stroke="currentColor" strokeDasharray="1000" strokeLinecap="round" strokeWidth="28"
              />
            </svg>
            <GlassPanel className="w-64 h-64 md:w-80 md:h-80 rounded-full flex flex-col items-center justify-center text-center p-8 z-10 shadow-2xl">
              <span className="text-primary font-bold tracking-widest text-sm uppercase mb-2">Phase</span>
              <h3 className="font-display text-5xl md:text-6xl text-on-surface mb-2">{last ? `Day ${differenceInDays(new Date(), parseISO(last.startDate)) + 1}` : '--'}</h3>
              <div className="bg-primary/10 px-6 py-1.5 rounded-full text-primary font-bold text-sm mb-4">{phase}</div>
              <p className="text-on-surface-variant text-sm max-w-[200px] leading-relaxed">{phaseMsg}</p>
            </GlassPanel>
            {last && (
              <GlassPanel initial={{ scale: 0, x: 50 }} animate={{ scale: 1, x: 0 }} transition={{ delay: 0.8 }} className="absolute top-8 right-12 md:right-20 p-4 py-3 rounded-2xl flex items-center gap-3 z-20 border-white/60 bg-white/60">
                <div className="w-10 h-10 rounded-full bg-secondary-container flex items-center justify-center text-secondary">
                  <Sparkles size={20} fill="currentColor" />
                </div>
                <div>
                  <p className="text-[10px] uppercase tracking-tighter font-black text-on-surface-variant opacity-60">Avg Cycle</p>
                  <p className="text-sm font-bold text-secondary">{cycleLength} days</p>
                </div>
              </GlassPanel>
            )}
          </div>
        </div>

        <div className="lg:col-span-5 space-y-8">
          <GlassPanel className="p-8 border-white/60 bg-white/60">
            <div className="flex justify-between items-start mb-8">
              <div>
                <h4 className="font-display text-2xl text-on-surface">Next Period</h4>
                <p className="text-on-surface-variant font-medium">{nextPeriod ? format(nextPeriod, 'MMM do') : '--'}</p>
              </div>
              <div className="text-primary bg-primary-fixed/30 p-4 rounded-2xl"><CalendarDays size={32} /></div>
            </div>
            <div className="flex items-baseline gap-2 mb-4">
              <span className="font-display text-6xl text-primary">{daysUntil}</span>
              <span className="text-2xl font-semibold text-on-surface-variant">Days Left</span>
            </div>
            <div className="w-full bg-surface-container rounded-full h-2.5 overflow-hidden">
              <motion.div initial={{ width: 0 }} animate={{ width: `${last ? Math.min(100, (cycleLength - daysUntil) / cycleLength * 100) : 0}%` }} transition={{ duration: 1, ease: "easeOut" }} className="bg-primary h-full rounded-full" />
            </div>
          </GlassPanel>

          <div className="bg-secondary-container/20 border border-secondary-container/30 p-8 rounded-3xl">
            <div className="flex gap-4">
              <Lightbulb className="text-secondary-container shrink-0" size={28} />
              <div>
                <h5 className="font-bold text-on-secondary-container mb-2">Cycle Insight</h5>
                <p className="text-on-secondary-container/80 italic leading-relaxed">
                  {cycles.length === 0
                    ? 'Start logging your periods to unlock personalized insights and predictions.'
                    : cycles.length === 1
                      ? 'One cycle logged! Log a few more to see patterns and predictions.'
                      : `Based on your last ${cycles.length} cycles, your average cycle is ${cycleLength} days. ${last ? `Next period expected around ${nextPeriod ? format(nextPeriod, 'MMM do') : '--'}.` : ''}`}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section>
        <div className="flex justify-between items-center mb-8">
          <h3 className="font-display text-3xl text-on-surface">Recent Cycles</h3>
        </div>
        {sorted.length === 0 ? (
          <GlassPanel className="p-12 text-center">
            <Droplets className="mx-auto text-primary/30 mb-4" size={48} />
            <p className="text-on-surface-variant text-lg">No cycles logged yet.</p>
            <p className="text-on-surface-variant/60 mt-1">Click "Log Period" to start tracking.</p>
          </GlassPanel>
        ) : (
          <div className="space-y-4">
            {sorted.slice(0, 5).map(cycle => (
              <GlassPanel key={cycle.id} className="flex items-center justify-between p-6">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-full bg-primary-fixed flex items-center justify-center text-primary">
                    <Droplets size={20} fill="currentColor" />
                  </div>
                  <div>
                    <p className="font-bold text-on-surface">{format(parseISO(cycle.startDate), 'MMM d, yyyy')}</p>
                    <p className="text-sm text-on-surface-variant">Flow: {cycle.flow}{cycle.endDate ? ` — Ended ${format(parseISO(cycle.endDate), 'MMM d')}` : ''}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className="px-3 py-1 rounded-full text-xs font-bold bg-surface-container-highest text-on-surface-variant capitalize">{cycle.flow}</span>
                </div>
              </GlassPanel>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
