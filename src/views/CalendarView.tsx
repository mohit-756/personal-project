import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { api, cycleEngine, CycleLog } from '@/src/api/client';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';

type DayType = 'period' | 'fertile' | 'ovulation' | 'pms' | 'regular' | 'future';

const DAY_STYLE: Record<DayType, { bg: string; text: string; border: string; label: string; emoji: string }> = {
  period:    { bg: 'rgba(232,121,160,0.25)', text: '#e879a0', border: '#e879a080', label: 'Period', emoji: '🩸' },
  fertile:   { bg: 'rgba(56,189,248,0.18)',  text: '#38bdf8', border: '#38bdf880', label: 'Fertile', emoji: '💫' },
  ovulation: { bg: 'rgba(251,146,60,0.22)',  text: '#fb923c', border: '#fb923c80', label: 'Ovulation', emoji: '⭐' },
  pms:       { bg: 'rgba(168,85,247,0.15)',  text: '#a855f7', border: '#a855f780', label: 'PMS Zone', emoji: '🌛' },
  regular:   { bg: 'transparent',            text: 'rgba(252,231,243,0.6)', border: 'rgba(255,255,255,0.05)', label: 'Regular', emoji: '' },
  future:    { bg: 'transparent',            text: 'rgba(252,231,243,0.25)', border: 'rgba(255,255,255,0.03)', label: '', emoji: '' },
};

function parseLocalDate(str: string): Date {
  const [y, m, d] = str.split('-').map(Number);
  return new Date(y, m - 1, d);
}

interface DayPopup {
  date: Date;
  dayType: DayType;
  logs: CycleLog[];
}

export function CalendarView() {
  const [cycles, setCycles] = useState<CycleLog[]>([]);
  const [settings, setSettings] = useState({ cycleLength: 28, periodLength: 5 });
  const [viewDate, setViewDate] = useState(new Date());
  const [popup, setPopup] = useState<DayPopup | null>(null);

  useEffect(() => {
    (async () => {
      const [c, s] = await Promise.all([api.getCycles(), api.getUserSettings()]);
      setCycles(c);
      if (s) setSettings({ cycleLength: s.cycleLength, periodLength: s.periodLength });
    })();
  }, []);

  const year = viewDate.getFullYear();
  const month = viewDate.getMonth();

  const firstDay = new Date(year, month, 1);
  // Mon-based: 0=Mon ... 6=Sun
  const startDow = (firstDay.getDay() + 6) % 7;
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const cells: (Date | null)[] = [];
  for (let i = 0; i < startDow; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(new Date(year, month, d));

  const toDateStr = (d: Date) =>
    `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

  const getLogsForDay = (d: Date) => {
    const ds = toDateStr(d);
    return cycles.filter(c => {
      if (c.date === ds) return true;
      if (c.startDate === ds) return true;
      if (c.isPeriodDay && c.startDate && c.endDate) {
        const s = parseLocalDate(c.startDate);
        const e = parseLocalDate(c.endDate);
        return d >= s && d <= e;
      }
      return false;
    });
  };

  const prevMonth = () => setViewDate(d => new Date(d.getFullYear(), d.getMonth() - 1, 1));
  const nextMonth = () => setViewDate(d => new Date(d.getFullYear(), d.getMonth() + 1, 1));

  const handleDayClick = (d: Date) => {
    const dayType = cycleEngine.getDayType(d, cycles, settings.cycleLength, settings.periodLength);
    const logs = getLogsForDay(d);
    setPopup({ date: d, dayType, logs });
  };

  const DOW_LABELS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-8">
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-3xl font-bold" style={{ color: 'var(--color-on-surface)' }}>Calendar</h1>
          <p className="text-sm mt-0.5" style={{ color: 'var(--color-muted)' }}>
            Your cycle history and predictions
          </p>
        </div>
      </motion.div>

      {/* Month Navigator */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="card p-6 space-y-5"
        style={{ background: 'var(--color-surface-elevated)' }}
      >
        <div className="flex items-center justify-between">
          <button onClick={prevMonth} className="w-9 h-9 rounded-xl flex items-center justify-center cursor-pointer transition-all hover:opacity-80" style={{ background: 'var(--color-surface-high)' }}>
            <ChevronLeft size={18} style={{ color: 'var(--color-on-surface)' }} />
          </button>
          <h2 className="font-display text-xl font-bold" style={{ color: 'var(--color-on-surface)' }}>
            {viewDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
          </h2>
          <button onClick={nextMonth} className="w-9 h-9 rounded-xl flex items-center justify-center cursor-pointer transition-all hover:opacity-80" style={{ background: 'var(--color-surface-high)' }}>
            <ChevronRight size={18} style={{ color: 'var(--color-on-surface)' }} />
          </button>
        </div>

        {/* DOW headers */}
        <div className="grid grid-cols-7 gap-1">
          {DOW_LABELS.map(d => (
            <div key={d} className="text-center text-xs font-semibold uppercase py-1" style={{ color: 'var(--color-muted)' }}>
              {d}
            </div>
          ))}
        </div>

        {/* Day grid */}
        <div className="grid grid-cols-7 gap-1">
          {cells.map((day, idx) => {
            if (!day) return <div key={`empty-${idx}`} />;

            const dtype = cycleEngine.getDayType(day, cycles, settings.cycleLength, settings.periodLength);
            const style = DAY_STYLE[dtype];
            const isToday = day.getTime() === today.getTime();
            const hasLog = getLogsForDay(day).length > 0;

            return (
              <motion.button
                key={day.toISOString()}
                whileTap={{ scale: 0.92 }}
                onClick={() => handleDayClick(day)}
                className="relative aspect-square rounded-xl flex flex-col items-center justify-center text-sm font-semibold cursor-pointer transition-all hover:brightness-110"
                style={{
                  background: style.bg,
                  color: style.text,
                  border: isToday
                    ? '2px solid var(--color-on-surface)'
                    : `1px solid ${style.border}`,
                  boxShadow: dtype === 'ovulation' ? '0 0 12px rgba(251,146,60,0.3)' : dtype === 'period' ? '0 0 8px rgba(232,121,160,0.2)' : 'none',
                }}
              >
                <span>{day.getDate()}</span>
                {hasLog && (
                  <div className="absolute bottom-1.5 w-1.5 h-1.5 rounded-full" style={{ background: style.text || 'var(--color-primary)' }} />
                )}
                {dtype === 'ovulation' && <span className="text-[8px] mt-0.5">⭐</span>}
              </motion.button>
            );
          })}
        </div>

        {/* Legend */}
        <div className="flex flex-wrap gap-3 pt-2 border-t" style={{ borderColor: 'rgba(255,255,255,0.06)' }}>
          {(Object.entries(DAY_STYLE) as [DayType, typeof DAY_STYLE[DayType]][])
            .filter(([k]) => k !== 'regular' && k !== 'future')
            .map(([type, style]) => (
              <div key={type} className="flex items-center gap-1.5">
                <div className="w-3.5 h-3.5 rounded-sm" style={{ background: style.bg, border: `1px solid ${style.border}` }} />
                <span className="text-xs" style={{ color: 'var(--color-muted)' }}>{style.label}</span>
              </div>
            ))}
          <div className="flex items-center gap-1.5">
            <div className="w-3.5 h-3.5 rounded-sm" style={{ border: '2px solid var(--color-on-surface)' }} />
            <span className="text-xs" style={{ color: 'var(--color-muted)' }}>Today</span>
          </div>
        </div>
      </motion.div>

      {/* Day Popup */}
      <AnimatePresence>
        {popup && (
          <div className="fixed inset-0 z-50 flex items-end md:items-center justify-center p-4" onClick={() => setPopup(null)}>
            <motion.div
              className="absolute inset-0"
              style={{ background: 'rgba(13,10,24,0.6)', backdropFilter: 'blur(4px)' }}
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            />
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 30 }}
              className="relative w-full max-w-sm card p-6 space-y-4 z-10"
              style={{ background: 'var(--color-surface-elevated)' }}
              onClick={e => e.stopPropagation()}
            >
              <div className="flex items-center justify-between">
                <h3 className="font-display text-lg font-bold" style={{ color: 'var(--color-on-surface)' }}>
                  {popup.date.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
                </h3>
                <button onClick={() => setPopup(null)} className="w-8 h-8 rounded-lg flex items-center justify-center cursor-pointer" style={{ background: 'var(--color-surface-high)' }}>
                  <X size={16} style={{ color: 'var(--color-muted)' }} />
                </button>
              </div>

              <div className="px-3 py-2 rounded-lg flex items-center gap-2" style={{ background: `${DAY_STYLE[popup.dayType].bg}`, border: `1px solid ${DAY_STYLE[popup.dayType].border}` }}>
                <span>{DAY_STYLE[popup.dayType].emoji}</span>
                <span className="text-sm font-semibold" style={{ color: DAY_STYLE[popup.dayType].text }}>
                  {DAY_STYLE[popup.dayType].label || 'Regular day'}
                </span>
              </div>

              {popup.logs.length > 0 ? (
                <div className="space-y-3">
                  <h4 className="text-xs font-semibold uppercase tracking-widest" style={{ color: 'var(--color-muted)' }}>Logged Data</h4>
                  {popup.logs.map(log => (
                    <div key={log.id} className="p-3 rounded-xl space-y-2" style={{ background: 'var(--color-surface-high)' }}>
                      <div className="flex items-center gap-2 flex-wrap">
                        {log.mood && <span className="text-lg">{log.mood}</span>}
                        <span className="text-xs px-2 py-0.5 rounded-full capitalize font-medium" style={{ background: 'rgba(232,121,160,0.15)', color: 'var(--color-primary)' }}>
                          {log.flow}
                        </span>
                        {log.bbt && <span className="text-xs" style={{ color: 'var(--color-muted)' }}>BBT: {log.bbt}°C</span>}
                      </div>
                      {log.symptoms?.length > 0 && (
                        <div className="flex flex-wrap gap-1">
                          {log.symptoms.map(s => (
                            <span key={s} className="text-[10px] px-1.5 py-0.5 rounded" style={{ background: 'rgba(255,255,255,0.07)', color: 'var(--color-muted)' }}>
                              {s}
                            </span>
                          ))}
                        </div>
                      )}
                      {log.notes && <p className="text-xs italic" style={{ color: 'var(--color-muted)' }}>{log.notes}</p>}
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-center py-4" style={{ color: 'var(--color-muted)' }}>
                  No data logged for this day.
                </p>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
