import { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { GlassPanel } from '@/src/components/GlassPanel';
import { api, CycleData } from '@/src/api/client';
import { format, parseISO } from 'date-fns';
import { Droplets, Trash2 } from 'lucide-react';

export function HistoryView() {
  const [cycles, setCycles] = useState<CycleData[]>([]);
  const [loading, setLoading] = useState(true);

  const load = () => api.getCycles().then(data => { setCycles(data); setLoading(false); });
  useEffect(() => { load(); }, []);

  const handleDelete = async (id: string) => {
    await api.deleteCycle(id);
    setCycles(prev => prev.filter(c => c.id !== id));
  };

  if (loading) return <div className="flex items-center justify-center h-64 text-on-surface-variant">Loading...</div>;

  return (
    <div className="flex-1 w-full max-w-7xl mx-auto space-y-8 pb-20">
      <header>
        <motion.h2 initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="font-display text-4xl text-on-surface mb-2">
          Cycle History
        </motion.h2>
        <p className="text-on-surface-variant text-lg">Review all your logged periods.</p>
      </header>

      {cycles.length === 0 ? (
        <GlassPanel className="p-12 text-center">
          <Droplets className="mx-auto text-primary/30 mb-4" size={48} />
          <p className="text-on-surface-variant text-lg">No cycles logged yet.</p>
        </GlassPanel>
      ) : (
        <div className="space-y-4">
          {cycles.map(cycle => (
            <motion.div key={cycle.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
              <GlassPanel className="flex items-center justify-between p-6">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-full bg-primary-fixed flex items-center justify-center text-primary">
                    <Droplets size={24} fill="currentColor" />
                  </div>
                  <div>
                    <p className="font-bold text-lg text-on-surface">{format(parseISO(cycle.startDate), 'MMMM d, yyyy')}</p>
                    <p className="text-sm text-on-surface-variant">
                      Flow: <span className="font-semibold capitalize">{cycle.flow}</span>
                      {cycle.endDate ? ` — Ended ${format(parseISO(cycle.endDate), 'MMM d, yyyy')}` : ' — Ongoing'}
                      {cycle.notes ? ` — ${cycle.notes}` : ''}
                    </p>
                  </div>
                </div>
                <button onClick={() => handleDelete(cycle.id)} className="p-2 hover:bg-error/10 rounded-full text-on-surface-variant hover:text-error transition-colors cursor-pointer">
                  <Trash2 size={20} />
                </button>
              </GlassPanel>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
