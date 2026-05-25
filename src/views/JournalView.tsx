import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { api, JournalEntry } from '@/src/api/client';
import { BookOpen, Plus, Edit2, Trash2, Check, X, ChevronDown, ChevronUp } from 'lucide-react';

const MOOD_OPTIONS = [
  { emoji: '😊', label: 'Happy' },
  { emoji: '😌', label: 'Calm' },
  { emoji: '🥰', label: 'Loved' },
  { emoji: '✨', label: 'Grateful' },
  { emoji: '🌸', label: 'Content' },
  { emoji: '😎', label: 'Confident' },
  { emoji: '😔', label: 'Sad' },
  { emoji: '😢', label: 'Crying' },
  { emoji: '😤', label: 'Irritable' },
  { emoji: '😰', label: 'Anxious' },
  { emoji: '😴', label: 'Tired' },
  { emoji: '🥺', label: 'Sensitive' },
];

function todayStr() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function formatDate(dateStr: string) {
  const [y, m, d] = dateStr.split('-').map(Number);
  return new Date(y, m - 1, d).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });
}

export function JournalView() {
  const [entries, setEntries] = useState<JournalEntry[]>([]);
  const [emoji, setEmoji] = useState('🌸');
  const [moodLabel, setMoodLabel] = useState('Content');
  const [text, setText] = useState('');
  const [saving, setSaving] = useState(false);
  const [expandedIds, setExpandedIds] = useState<Set<string>>(new Set());
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editText, setEditText] = useState('');
  const [showForm, setShowForm] = useState(false);

  const today = todayStr();

  const loadEntries = async () => {
    const data = await api.getJournalEntries();
    setEntries(data);
  };

  useEffect(() => { loadEntries(); }, []);

  const todayEntry = entries.find(e => e.date === today);

  const handleSave = async () => {
    if (!text.trim()) return;
    setSaving(true);
    try {
      if (todayEntry) {
        await api.updateJournalEntry(todayEntry.id, { emoji, moodLabel, text });
      } else {
        await api.addJournalEntry({ date: today, emoji, moodLabel, text });
      }
      await loadEntries();
      setShowForm(false);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    await api.deleteJournalEntry(id);
    await loadEntries();
  };

  const startEdit = (entry: JournalEntry) => {
    setEditingId(entry.id);
    setEditText(entry.text);
  };

  const saveEdit = async (id: string) => {
    await api.updateJournalEntry(id, { text: editText });
    setEditingId(null);
    await loadEntries();
  };

  const toggleExpand = (id: string) => {
    setExpandedIds(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  // 7-day week strip
  const weekDays = Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - 6 + i);
    return d;
  });

  return (
    <div className="max-w-2xl mx-auto space-y-6 pb-10">
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-3xl font-bold" style={{ color: 'var(--color-on-surface)' }}>My Journal</h1>
          <p className="text-sm mt-0.5" style={{ color: 'var(--color-muted)' }}>Your private space to reflect</p>
        </div>
        <BookOpen size={24} style={{ color: 'var(--color-primary)' }} />
      </motion.div>

      {/* Week Strip */}
      <div className="flex gap-2 overflow-x-auto pb-1">
        {weekDays.map(d => {
          const ds = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
          const hasEntry = entries.some(e => e.date === ds);
          const isToday = ds === today;
          const entry = entries.find(e => e.date === ds);
          return (
            <div
              key={ds}
              className="flex flex-col items-center gap-1.5 p-2.5 rounded-xl min-w-[52px] transition-all"
              style={{
                background: isToday ? 'rgba(232,121,160,0.15)' : 'var(--color-surface-elevated)',
                border: isToday ? '1.5px solid rgba(232,121,160,0.5)' : '1px solid rgba(255,255,255,0.06)',
              }}
            >
              <span className="text-[10px] font-semibold uppercase" style={{ color: 'var(--color-muted)' }}>
                {d.toLocaleDateString('en-US', { weekday: 'short' })}
              </span>
              <span className="text-base font-bold" style={{ color: isToday ? 'var(--color-primary)' : 'var(--color-on-surface)' }}>
                {d.getDate()}
              </span>
              {hasEntry && entry ? (
                <span className="text-base">{entry.emoji}</span>
              ) : (
                <div className="w-5 h-5 rounded-full" style={{ background: 'var(--color-surface-high)' }} />
              )}
            </div>
          );
        })}
      </div>

      {/* Today's Entry Card */}
      <AnimatePresence>
        {!todayEntry && !showForm && (
          <motion.button
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            onClick={() => setShowForm(true)}
            className="w-full card p-6 text-center space-y-3 cursor-pointer transition-all hover:opacity-80"
            style={{ background: 'var(--color-surface-elevated)', border: '1px dashed rgba(232,121,160,0.3)' }}
          >
            <Plus size={28} style={{ color: 'var(--color-primary)', margin: '0 auto' }} />
            <h3 className="font-display text-lg font-bold" style={{ color: 'var(--color-on-surface)' }}>Write Today's Entry</h3>
            <p className="text-sm" style={{ color: 'var(--color-muted)' }}>How are you feeling today? Take a moment to reflect.</p>
          </motion.button>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {(showForm || (!todayEntry && false)) && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="card p-6 space-y-5"
            style={{ background: 'var(--color-surface-elevated)' }}
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-bold" style={{ color: 'var(--color-on-surface)' }}>
                {todayEntry ? 'Edit Today' : "Today's Entry"}
              </h3>
              <button onClick={() => setShowForm(false)} className="cursor-pointer" style={{ color: 'var(--color-muted)' }}>
                <X size={20} />
              </button>
            </div>

            <div className="space-y-2">
              <h4 className="text-xs font-semibold uppercase tracking-widest" style={{ color: 'var(--color-muted)' }}>How are you feeling?</h4>
              <div className="grid grid-cols-6 gap-2">
                {MOOD_OPTIONS.map(m => (
                  <button
                    key={m.emoji}
                    type="button"
                    onClick={() => { setEmoji(m.emoji); setMoodLabel(m.label); }}
                    className="flex flex-col items-center gap-1 py-2.5 rounded-xl cursor-pointer transition-all"
                    style={{
                      background: emoji === m.emoji ? 'rgba(232,121,160,0.2)' : 'var(--color-surface-high)',
                      border: `1px solid ${emoji === m.emoji ? 'rgba(232,121,160,0.5)' : 'rgba(255,255,255,0.06)'}`,
                      transform: emoji === m.emoji ? 'scale(1.05)' : 'scale(1)',
                    }}
                    title={m.label}
                  >
                    <span className="text-xl">{m.emoji}</span>
                    <span className="text-[9px]" style={{ color: 'var(--color-muted)' }}>{m.label}</span>
                  </button>
                ))}
              </div>
            </div>

            <textarea
              value={text}
              onChange={e => setText(e.target.value)}
              placeholder={`${emoji} What's on your mind today? How does your body feel? Any reflections...`}
              rows={6}
              className="w-full px-4 py-3 text-sm resize-none"
            />

            <button
              onClick={handleSave}
              disabled={saving || !text.trim()}
              className="w-full py-3.5 rounded-xl font-bold text-white cursor-pointer transition-all hover:opacity-90 disabled:opacity-50 gradient-primary"
            >
              {saving ? 'Saving...' : `Save ${emoji} Entry`}
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Today's existing entry */}
      {todayEntry && !showForm && (
        <div className="card p-5 space-y-3" style={{ background: 'var(--color-surface-elevated)', border: '1px solid rgba(232,121,160,0.2)' }}>
          <div className="flex items-center gap-3">
            <span className="text-3xl">{todayEntry.emoji}</span>
            <div className="flex-1">
              <p className="text-xs font-semibold" style={{ color: 'var(--color-muted)' }}>Today · {todayEntry.moodLabel}</p>
              <p className="text-sm font-bold" style={{ color: 'var(--color-on-surface)' }}>Today's Entry</p>
            </div>
            <button
              onClick={() => { setShowForm(true); setEmoji(todayEntry.emoji); setMoodLabel(todayEntry.moodLabel); setText(todayEntry.text); }}
              className="cursor-pointer p-1.5 rounded-lg hover:opacity-70 transition-all"
              style={{ color: 'var(--color-muted)' }}
            >
              <Edit2 size={16} />
            </button>
          </div>
          <p className="text-sm leading-relaxed" style={{ color: 'var(--color-on-surface)' }}>{todayEntry.text}</p>
        </div>
      )}

      {/* Past entries timeline */}
      <div className="space-y-4">
        <h2 className="font-display text-lg font-bold" style={{ color: 'var(--color-on-surface)' }}>
          Past Entries {entries.filter(e => e.date !== today).length > 0 && `(${entries.filter(e => e.date !== today).length})`}
        </h2>

        {entries.filter(e => e.date !== today).length === 0 && (
          <div className="text-center py-8" style={{ color: 'var(--color-muted)' }}>
            <p className="text-4xl mb-3">📖</p>
            <p className="text-sm">No past entries yet. Start writing regularly!</p>
          </div>
        )}

        {entries.filter(e => e.date !== today).map((entry, idx) => {
          const isExpanded = expandedIds.has(entry.id);
          const isEditing = editingId === entry.id;
          const preview = entry.text.split('\n').slice(0, 2).join('\n');
          const needsExpand = entry.text.length > 120;

          return (
            <motion.div
              key={entry.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.05 }}
              className="card p-5 space-y-3"
              style={{ background: 'var(--color-surface-elevated)' }}
            >
              <div className="flex items-start gap-3">
                <span className="text-2xl flex-shrink-0">{entry.emoji}</span>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <p className="text-xs font-semibold" style={{ color: 'var(--color-muted)' }}>
                      {formatDate(entry.date)}
                    </p>
                    <span className="text-xs px-2 py-0.5 rounded-full" style={{ background: 'var(--color-surface-high)', color: 'var(--color-muted)' }}>
                      {entry.moodLabel}
                    </span>
                  </div>
                </div>
                <div className="flex gap-1 flex-shrink-0">
                  <button onClick={() => startEdit(entry)} className="p-1.5 rounded-lg cursor-pointer hover:opacity-70" style={{ color: 'var(--color-muted)' }}>
                    <Edit2 size={14} />
                  </button>
                  <button onClick={() => handleDelete(entry.id)} className="p-1.5 rounded-lg cursor-pointer hover:opacity-70" style={{ color: 'var(--color-error)' }}>
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>

              {isEditing ? (
                <div className="space-y-2">
                  <textarea
                    value={editText}
                    onChange={e => setEditText(e.target.value)}
                    rows={4}
                    className="w-full px-3 py-2 text-sm resize-none"
                  />
                  <div className="flex gap-2">
                    <button onClick={() => saveEdit(entry.id)} className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer" style={{ background: 'var(--color-success)', color: '#0d0a18' }}>
                      <Check size={12} /> Save
                    </button>
                    <button onClick={() => setEditingId(null)} className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer" style={{ background: 'var(--color-surface-high)', color: 'var(--color-muted)' }}>
                      <X size={12} /> Cancel
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  <p className="text-sm leading-relaxed whitespace-pre-wrap" style={{ color: 'var(--color-on-surface)' }}>
                    {isExpanded ? entry.text : preview}
                    {!isExpanded && needsExpand && '...'}
                  </p>
                  {needsExpand && (
                    <button
                      onClick={() => toggleExpand(entry.id)}
                      className="flex items-center gap-1 text-xs cursor-pointer"
                      style={{ color: 'var(--color-primary)' }}
                    >
                      {isExpanded ? <><ChevronUp size={14} /> Show less</> : <><ChevronDown size={14} /> Read more</>}
                    </button>
                  )}
                </>
              )}
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
