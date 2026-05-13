import { useState } from 'react';
import { motion } from 'motion/react';
import { GlassPanel } from '@/src/components/GlassPanel';
import { api } from '@/src/api/client';
import { CalendarDays, Droplets, ArrowLeft } from 'lucide-react';

interface LogPeriodViewProps {
  onDone: () => void;
}

export function LogPeriodView({ onDone }: LogPeriodViewProps) {
  const [startDate, setStartDate] = useState(new Date().toISOString().slice(0, 10));
  const [endDate, setEndDate] = useState('');
  const [flow, setFlow] = useState<'light' | 'medium' | 'heavy'>('medium');
  const [notes, setNotes] = useState('');
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    setSaving(true);
    try {
      await api.addCycle({ startDate, flow, endDate: endDate || undefined, notes: notes || undefined });
      onDone();
    } catch {
      setSaving(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="max-w-2xl mx-auto py-8"
    >
      <button onClick={onDone} className="flex items-center gap-2 text-on-surface-variant hover:text-on-surface mb-8 transition-colors cursor-pointer">
        <ArrowLeft size={20} /> Back to Dashboard
      </button>

      <GlassPanel className="p-10">
        <div className="flex items-center gap-4 mb-8">
          <div className="w-16 h-16 rounded-2xl bg-primary-fixed flex items-center justify-center text-primary">
            <Droplets size={32} fill="currentColor" />
          </div>
          <div>
            <h2 className="font-display text-3xl text-on-surface">Log Period</h2>
            <p className="text-on-surface-variant">Record your cycle details below.</p>
          </div>
        </div>

        <div className="space-y-8">
          <div>
            <label className="flex items-center gap-2 font-bold text-on-surface mb-3">
              <CalendarDays size={20} className="text-primary" /> Start Date
            </label>
            <input
              type="date"
              value={startDate}
              onChange={e => setStartDate(e.target.value)}
              className="w-full bg-surface-container-low border-none rounded-2xl py-4 px-6 soft-inset text-on-surface outline-hidden cursor-pointer"
              required
            />
          </div>

          <div>
            <label className="flex items-center gap-2 font-bold text-on-surface mb-3">
              <CalendarDays size={20} className="text-primary" /> End Date <span className="text-on-surface-variant font-normal text-sm">(optional)</span>
            </label>
            <input
              type="date"
              value={endDate}
              onChange={e => setEndDate(e.target.value)}
              className="w-full bg-surface-container-low border-none rounded-2xl py-4 px-6 soft-inset text-on-surface outline-hidden cursor-pointer"
            />
          </div>

          <div>
            <label className="flex items-center gap-2 font-bold text-on-surface mb-3">
              <Droplets size={20} className="text-primary" /> Flow Intensity
            </label>
            <div className="flex gap-4">
              {(['light', 'medium', 'heavy'] as const).map(f => (
                <button
                  key={f}
                  onClick={() => setFlow(f)}
                  className={`flex-1 py-4 rounded-2xl font-bold text-lg transition-all cursor-pointer capitalize ${
                    flow === f
                      ? 'bg-primary text-white shadow-lg shadow-primary/20'
                      : 'bg-surface-container-low text-on-surface-variant hover:bg-surface-container'
                  }`}
                >
                  {f}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="flex items-center gap-2 font-bold text-on-surface mb-3">
              Notes <span className="text-on-surface-variant font-normal text-sm">(optional)</span>
            </label>
            <textarea
              value={notes}
              onChange={e => setNotes(e.target.value)}
              placeholder="Cramps, bloating, mood, or anything else..."
              rows={3}
              className="w-full bg-surface-container-low border-none rounded-2xl py-4 px-6 soft-inset text-on-surface outline-hidden resize-none"
            />
          </div>

          <div className="flex gap-4 pt-4">
            <button
              onClick={onDone}
              className="flex-1 py-4 rounded-2xl border border-outline-variant text-on-surface-variant font-bold hover:bg-surface-container transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              onClick={handleSave}
              disabled={saving}
              className="flex-1 py-4 bg-primary text-white rounded-2xl font-bold text-lg shadow-lg shadow-primary/20 hover:brightness-110 transition-all cursor-pointer disabled:opacity-50"
            >
              {saving ? 'Saving...' : 'Save Entry'}
            </button>
          </div>
        </div>
      </GlassPanel>
    </motion.div>
  );
}
