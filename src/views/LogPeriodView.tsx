import { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { api, CycleLog } from '@/src/api/client';
import { SymptomGrid } from '@/src/components/SymptomGrid';
import { Check, ChevronLeft } from 'lucide-react';

interface LogPeriodViewProps {
  onDone?: () => void;
}

const FLOW_OPTIONS = [
  { id: 'spotting', label: 'Spotting', color: '#fda4af', dot: '·' },
  { id: 'light', label: 'Light', color: '#f9a8d4', dot: '•' },
  { id: 'medium', label: 'Medium', color: '#e879a0', dot: '●' },
  { id: 'heavy', label: 'Heavy', color: '#be185d', dot: '●' },
  { id: 'super-heavy', label: 'Super Heavy', color: '#9f1239', dot: '◉' },
];

const DISCHARGE_OPTIONS = [
  { id: 'none', label: 'None', emoji: '🌸' },
  { id: 'dry', label: 'Dry', emoji: '🏜️' },
  { id: 'sticky', label: 'Sticky', emoji: '🍯' },
  { id: 'creamy', label: 'Creamy', emoji: '🥛' },
  { id: 'watery', label: 'Watery', emoji: '💧' },
  { id: 'egg-white', label: 'Egg White', emoji: '🥚' },
];

const MOOD_OPTIONS = [
  { emoji: '😊', label: 'Happy' },
  { emoji: '😌', label: 'Calm' },
  { emoji: '😎', label: 'Confident' },
  { emoji: '🥰', label: 'Loved' },
  { emoji: '😔', label: 'Sad' },
  { emoji: '😢', label: 'Crying' },
  { emoji: '😤', label: 'Irritable' },
  { emoji: '😰', label: 'Anxious' },
  { emoji: '😣', label: 'In Pain' },
  { emoji: '😴', label: 'Tired' },
  { emoji: '🤢', label: 'Nauseous' },
  { emoji: '🥺', label: 'Sensitive' },
];

function todayStr() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function Toast({ message, onClose }: { message: string; onClose: () => void }) {
  useEffect(() => {
    const t = setTimeout(onClose, 3000);
    return () => clearTimeout(t);
  }, [onClose]);
  return (
    <motion.div
      initial={{ opacity: 0, y: 40 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 40 }}
      className="fixed bottom-24 md:bottom-8 left-1/2 -translate-x-1/2 z-[9999] flex items-center gap-3 px-5 py-3 rounded-2xl shadow-xl"
      style={{ background: 'var(--color-success)', color: '#0d0a18', fontWeight: 600, minWidth: 200 }}
    >
      <Check size={18} />
      {message}
    </motion.div>
  );
}

export function LogPeriodView({ onDone }: LogPeriodViewProps) {
  const [date, setDate] = useState(todayStr());
  const [isPeriodDay, setIsPeriodDay] = useState(true);
  const [flow, setFlow] = useState<string>('medium');
  const [symptoms, setSymptoms] = useState<string[]>([]);
  const [bbt, setBbt] = useState('');
  const [discharge, setDischarge] = useState('');
  const [mood, setMood] = useState('');
  const [notes, setNotes] = useState('');
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState('');

  // Pre-fill existing log for selected date
  useEffect(() => {
    (async () => {
      const cycles = await api.getCycles();
      const existing = cycles.find(c => c.date === date);
      if (existing) {
        setIsPeriodDay(existing.isPeriodDay !== false);
        setFlow(existing.flow || 'medium');
        setSymptoms(existing.symptoms || []);
        if (existing.bbt) setBbt(String(existing.bbt));
        setDischarge(existing.discharge || '');
        setMood(existing.mood || '');
        setNotes(existing.notes || '');
      }
    })();
  }, [date]);

  const handleSave = async () => {
    setSaving(true);
    try {
      const cycles = await api.getCycles();
      const existing = cycles.find(c => c.date === date);
      const payload: Partial<CycleLog> = {
        date,
        startDate: date,
        flow: flow as CycleLog['flow'],
        symptoms,
        bbt: bbt ? parseFloat(bbt) : undefined,
        discharge: discharge || undefined,
        mood: mood || undefined,
        notes: notes || undefined,
        isPeriodDay,
      };

      if (existing) {
        await api.updateCycle(existing.id, payload);
      } else {
        await api.addCycle(payload);
      }
      setToast('Entry saved! 🌸');
      setTimeout(() => {
        if (onDone) onDone();
      }, 2000);
    } catch (e) {
      setToast('Error saving. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  const sectionClass = "card p-5 space-y-4";
  const sectionStyle = { background: 'var(--color-surface-elevated)' };

  return (
    <div className="max-w-2xl mx-auto space-y-5 pb-10">
      {toast && <Toast message={toast} onClose={() => setToast('')} />}

      {/* Header */}
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="flex items-center gap-3">
        {onDone && (
          <button onClick={onDone} className="w-9 h-9 rounded-xl flex items-center justify-center cursor-pointer" style={{ background: 'var(--color-surface-elevated)' }}>
            <ChevronLeft size={20} style={{ color: 'var(--color-on-surface)' }} />
          </button>
        )}
        <div>
          <h1 className="font-display text-2xl font-bold" style={{ color: 'var(--color-on-surface)' }}>Log Today</h1>
          <p className="text-sm" style={{ color: 'var(--color-muted)' }}>Track your cycle and symptoms</p>
        </div>
      </motion.div>

      {/* Section 1: Date */}
      <div className={sectionClass} style={sectionStyle}>
        <h3 className="text-sm font-bold uppercase tracking-widest" style={{ color: 'var(--color-muted)' }}>📅 Date</h3>
        <input
          type="date"
          value={date}
          onChange={e => setDate(e.target.value)}
          max={todayStr()}
          className="w-full px-4 py-3 text-sm"
        />
      </div>

      {/* Section 2: Period Day + Flow */}
      <div className={sectionClass} style={sectionStyle}>
        <h3 className="text-sm font-bold uppercase tracking-widest" style={{ color: 'var(--color-muted)' }}>🩸 Is this a period day?</h3>
        <div className="flex gap-3">
          {[true, false].map(v => (
            <button
              key={String(v)}
              type="button"
              onClick={() => setIsPeriodDay(v)}
              className="flex-1 py-3 rounded-xl text-sm font-semibold cursor-pointer transition-all"
              style={{
                background: isPeriodDay === v ? (v ? 'rgba(232,121,160,0.2)' : 'rgba(56,189,248,0.1)') : 'var(--color-surface-high)',
                color: isPeriodDay === v ? (v ? 'var(--color-primary)' : 'var(--color-tertiary)') : 'var(--color-muted)',
                border: `1px solid ${isPeriodDay === v ? (v ? 'rgba(232,121,160,0.4)' : 'rgba(56,189,248,0.3)') : 'rgba(255,255,255,0.06)'}`,
              }}
            >
              {v ? '🩸 Yes' : '✨ No'}
            </button>
          ))}
        </div>

        {isPeriodDay && (
          <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} className="space-y-3">
            <h4 className="text-xs font-semibold" style={{ color: 'var(--color-muted)' }}>Flow Intensity</h4>
            <div className="grid grid-cols-5 gap-2">
              {FLOW_OPTIONS.map(f => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setFlow(f.id)}
                  className="flex flex-col items-center gap-1.5 py-3 rounded-xl cursor-pointer transition-all"
                  style={{
                    background: flow === f.id ? `${f.color}20` : 'var(--color-surface-high)',
                    border: `1px solid ${flow === f.id ? f.color + '60' : 'rgba(255,255,255,0.06)'}`,
                  }}
                >
                  <span className="text-xl font-black" style={{ color: f.color }}>{f.dot}</span>
                  <span className="text-[10px] font-medium" style={{ color: flow === f.id ? f.color : 'var(--color-muted)' }}>
                    {f.label}
                  </span>
                </button>
              ))}
            </div>
          </motion.div>
        )}
      </div>

      {/* Section 3: Symptoms */}
      <div className={sectionClass} style={sectionStyle}>
        <h3 className="text-sm font-bold uppercase tracking-widest" style={{ color: 'var(--color-muted)' }}>⚡ Symptoms</h3>
        <SymptomGrid selected={symptoms} onChange={setSymptoms} />
      </div>

      {/* Section 4: BBT */}
      <div className={sectionClass} style={sectionStyle}>
        <h3 className="text-sm font-bold uppercase tracking-widest" style={{ color: 'var(--color-muted)' }}>🌡️ Basal Body Temperature (optional)</h3>
        <div className="flex items-center gap-3">
          <input
            type="number"
            value={bbt}
            onChange={e => setBbt(e.target.value)}
            placeholder="e.g. 36.5"
            min={35}
            max={39}
            step={0.1}
            className="flex-1 px-4 py-3 text-sm"
          />
          <span className="text-sm font-semibold" style={{ color: 'var(--color-muted)' }}>°C</span>
        </div>
        <p className="text-xs" style={{ color: 'var(--color-muted)' }}>Measure right after waking, before getting up</p>
      </div>

      {/* Section 5: Discharge */}
      <div className={sectionClass} style={sectionStyle}>
        <h3 className="text-sm font-bold uppercase tracking-widest" style={{ color: 'var(--color-muted)' }}>💧 Discharge Type (optional)</h3>
        <div className="grid grid-cols-3 gap-2">
          {DISCHARGE_OPTIONS.map(d => (
            <button
              key={d.id}
              type="button"
              onClick={() => setDischarge(discharge === d.id ? '' : d.id)}
              className="flex flex-col items-center gap-1 py-3 rounded-xl cursor-pointer transition-all"
              style={{
                background: discharge === d.id ? 'rgba(56,189,248,0.15)' : 'var(--color-surface-high)',
                border: `1px solid ${discharge === d.id ? 'rgba(56,189,248,0.4)' : 'rgba(255,255,255,0.06)'}`,
              }}
            >
              <span className="text-lg">{d.emoji}</span>
              <span className="text-[10px] font-medium" style={{ color: discharge === d.id ? 'var(--color-tertiary)' : 'var(--color-muted)' }}>
                {d.label}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Section 6: Mood */}
      <div className={sectionClass} style={sectionStyle}>
        <h3 className="text-sm font-bold uppercase tracking-widest" style={{ color: 'var(--color-muted)' }}>💭 Today's Mood</h3>
        <div className="grid grid-cols-6 gap-2">
          {MOOD_OPTIONS.map(m => (
            <button
              key={m.emoji}
              type="button"
              onClick={() => setMood(mood === m.emoji ? '' : m.emoji)}
              className="flex flex-col items-center gap-1 py-2.5 rounded-xl cursor-pointer transition-all"
              style={{
                background: mood === m.emoji ? 'rgba(232,121,160,0.2)' : 'var(--color-surface-high)',
                border: `1px solid ${mood === m.emoji ? 'rgba(232,121,160,0.5)' : 'rgba(255,255,255,0.06)'}`,
                transform: mood === m.emoji ? 'scale(1.05)' : 'scale(1)',
              }}
              title={m.label}
            >
              <span className="text-2xl">{m.emoji}</span>
              <span className="text-[9px]" style={{ color: 'var(--color-muted)' }}>{m.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Section 7: Notes */}
      <div className={sectionClass} style={sectionStyle}>
        <h3 className="text-sm font-bold uppercase tracking-widest" style={{ color: 'var(--color-muted)' }}>📝 Notes (optional)</h3>
        <textarea
          value={notes}
          onChange={e => setNotes(e.target.value)}
          placeholder="How are you feeling? Any observations..."
          rows={4}
          className="w-full px-4 py-3 text-sm resize-none"
        />
      </div>

      {/* Save Button */}
      <motion.button
        whileTap={{ scale: 0.97 }}
        onClick={handleSave}
        disabled={saving}
        className="w-full py-4 rounded-2xl font-bold text-white text-base cursor-pointer gradient-primary disabled:opacity-60 transition-all hover:opacity-90"
        style={{ boxShadow: '0 4px 20px rgba(232,121,160,0.3)' }}
      >
        {saving ? 'Saving...' : '💾 Save Entry'}
      </motion.button>
    </div>
  );
}