import { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { api, User } from '@/src/api/client';
import { Settings, Key, Download, Trash2, LogOut, Check, AlertTriangle } from 'lucide-react';

interface SettingsViewProps {
  onLogout: () => void;
}

const SUPPLEMENTS = [
  { id: 'birth-control', label: 'Birth Control Pill', emoji: '💊' },
  { id: 'iron', label: 'Iron Supplement', emoji: '🔴' },
  { id: 'vitamin-d', label: 'Vitamin D', emoji: '☀️' },
  { id: 'magnesium', label: 'Magnesium', emoji: '🌿' },
  { id: 'folate', label: 'Folate / Folic Acid', emoji: '🌱' },
  { id: 'omega-3', label: 'Omega-3', emoji: '🐟' },
];

export function SettingsView({ onLogout }: SettingsViewProps) {
  const [user, setUser] = useState<User | null>(null);
  const [cycleLength, setCycleLength] = useState(28);
  const [periodLength, setPeriodLength] = useState(5);
  const [supplements, setSupplements] = useState<string[]>([]);
  const [geminiKey, setGeminiKey] = useState('');
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [showDangerZone, setShowDangerZone] = useState(false);

  useEffect(() => {
    (async () => {
      const u = await api.getUserSettings();
      if (u) {
        setUser(u);
        setCycleLength(u.cycleLength);
        setPeriodLength(u.periodLength);
        setSupplements(u.supplements || []);
      }
      setGeminiKey(localStorage.getItem('gemini_api_key') || '');
    })();
  }, []);

  const handleSave = async () => {
    setSaving(true);
    try {
      await api.updateUserSettings({ cycleLength, periodLength, supplements });
      if (geminiKey.trim()) {
        localStorage.setItem('gemini_api_key', geminiKey.trim());
      } else {
        localStorage.removeItem('gemini_api_key');
      }
      setSaved(true);
      setTimeout(() => setSaved(false), 2500);
    } finally {
      setSaving(false);
    }
  };

  const toggleSupplement = (id: string) => {
    setSupplements(prev => prev.includes(id) ? prev.filter(s => s !== id) : [...prev, id]);
  };

  const handleExport = async () => {
    const cycles = JSON.parse(localStorage.getItem('_cf_cycles') || '[]');
    const journal = JSON.parse(localStorage.getItem('_cf_journal') || '[]');
    const report = {
      exportedAt: new Date().toISOString(),
      user: { username: user?.username, email: user?.email, cycleLength, periodLength },
      cycles: cycles.filter((c: any) => c.userId === user?.id),
      journalEntries: journal.filter((j: any) => j.userId === user?.id),
    };
    const blob = new Blob([JSON.stringify(report, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `cycleflow-export-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleClearData = () => {
    if (!window.confirm('Are you sure? This will permanently delete all your cycle logs and journal entries.')) return;
    const userId = user?.id;
    if (!userId) return;
    const cycles = JSON.parse(localStorage.getItem('_cf_cycles') || '[]');
    localStorage.setItem('_cf_cycles', JSON.stringify(cycles.filter((c: any) => c.userId !== userId)));
    const journal = JSON.parse(localStorage.getItem('_cf_journal') || '[]');
    localStorage.setItem('_cf_journal', JSON.stringify(journal.filter((j: any) => j.userId !== userId)));
    window.location.reload();
  };

  const sectionClass = "card p-6 space-y-5";
  const sectionStyle = { background: 'var(--color-surface-elevated)' };

  return (
    <div className="max-w-2xl mx-auto space-y-6 pb-10">
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="flex items-center gap-3">
        <Settings size={22} style={{ color: 'var(--color-primary)' }} />
        <div>
          <h1 className="font-display text-3xl font-bold" style={{ color: 'var(--color-on-surface)' }}>Settings</h1>
          <p className="text-sm" style={{ color: 'var(--color-muted)' }}>Manage your preferences and data</p>
        </div>
      </motion.div>

      {/* Profile */}
      {user && (
        <div className={sectionClass} style={sectionStyle}>
          <h2 className="text-sm font-bold uppercase tracking-widest" style={{ color: 'var(--color-muted)' }}>👤 Profile</h2>
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl gradient-primary flex items-center justify-center text-white font-display text-2xl font-black">
              {user.username?.charAt(0)?.toUpperCase() || '?'}
            </div>
            <div>
              <p className="font-display text-lg font-bold" style={{ color: 'var(--color-on-surface)' }}>{user.username}</p>
              <p className="text-sm" style={{ color: 'var(--color-muted)' }}>{user.email}</p>
              <p className="text-xs mt-1" style={{ color: 'var(--color-muted)' }}>
                Member since {new Date(user.createdAt).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Cycle Settings */}
      <div className={sectionClass} style={sectionStyle}>
        <h2 className="text-sm font-bold uppercase tracking-widest" style={{ color: 'var(--color-muted)' }}>🔄 Cycle Settings</h2>

        <div className="space-y-4">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <label className="text-sm font-semibold" style={{ color: 'var(--color-on-surface)' }}>Average cycle length</label>
              <span className="font-display text-xl font-bold" style={{ color: 'var(--color-primary)' }}>{cycleLength} days</span>
            </div>
            <input
              type="range" min={21} max={45} value={cycleLength}
              onChange={e => setCycleLength(Number(e.target.value))}
              className="w-full h-2 rounded-full appearance-none cursor-pointer"
              style={{ background: `linear-gradient(to right, var(--color-primary) 0%, var(--color-primary) ${((cycleLength - 21) / 24) * 100}%, var(--color-surface-high) ${((cycleLength - 21) / 24) * 100}%, var(--color-surface-high) 100%)` }}
            />
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <label className="text-sm font-semibold" style={{ color: 'var(--color-on-surface)' }}>Period duration</label>
              <span className="font-display text-xl font-bold" style={{ color: 'var(--color-secondary)' }}>{periodLength} days</span>
            </div>
            <input
              type="range" min={2} max={9} value={periodLength}
              onChange={e => setPeriodLength(Number(e.target.value))}
              className="w-full h-2 rounded-full appearance-none cursor-pointer"
              style={{ background: `linear-gradient(to right, var(--color-secondary) 0%, var(--color-secondary) ${((periodLength - 2) / 7) * 100}%, var(--color-surface-high) ${((periodLength - 2) / 7) * 100}%, var(--color-surface-high) 100%)` }}
            />
          </div>
        </div>
      </div>

      {/* Supplements */}
      <div className={sectionClass} style={sectionStyle}>
        <h2 className="text-sm font-bold uppercase tracking-widest" style={{ color: 'var(--color-muted)' }}>💊 Supplements & Reminders</h2>
        <div className="space-y-2">
          {SUPPLEMENTS.map(sup => {
            const isOn = supplements.includes(sup.id);
            return (
              <button
                key={sup.id}
                onClick={() => toggleSupplement(sup.id)}
                className="w-full flex items-center gap-4 px-4 py-3 rounded-xl cursor-pointer transition-all text-left"
                style={{
                  background: isOn ? 'var(--color-primary-glow)' : 'var(--color-surface-high)',
                  border: `1px solid ${isOn ? 'rgba(232,121,160,0.3)' : 'rgba(255,255,255,0.05)'}`,
                }}
              >
                <span className="text-xl">{sup.emoji}</span>
                <span className="flex-1 text-sm font-medium" style={{ color: 'var(--color-on-surface)' }}>{sup.label}</span>
                <div className="w-5 h-5 rounded-full flex items-center justify-center" style={{ background: isOn ? 'var(--color-primary)' : 'rgba(255,255,255,0.1)' }}>
                  {isOn && <Check size={12} className="text-white" />}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Gemini API Key */}
      <div className={sectionClass} style={sectionStyle}>
        <div className="flex items-center gap-2">
          <Key size={16} style={{ color: 'var(--color-accent)' }} />
          <h2 className="text-sm font-bold uppercase tracking-widest" style={{ color: 'var(--color-muted)' }}>Gemini API Key</h2>
        </div>
        <p className="text-xs" style={{ color: 'var(--color-muted)' }}>
          Add your free Google Gemini API key to enable dynamic AI chat with Dr. Elena. Get yours at{' '}
          <a href="https://aistudio.google.com/app/apikey" target="_blank" rel="noreferrer" style={{ color: 'var(--color-primary)' }}>
            aistudio.google.com
          </a>
        </p>
        <input
          type="password"
          value={geminiKey}
          onChange={e => setGeminiKey(e.target.value)}
          placeholder="AIza..."
          className="w-full px-4 py-3 text-sm font-mono"
        />
        {geminiKey && (
          <div className="flex items-center gap-2 text-xs" style={{ color: 'var(--color-success)' }}>
            <Check size={14} /> API key will be saved to this browser only
          </div>
        )}
      </div>

      {/* Save Button */}
      <motion.button
        whileTap={{ scale: 0.97 }}
        onClick={handleSave}
        disabled={saving}
        className="w-full py-4 rounded-2xl font-bold text-white cursor-pointer gradient-primary disabled:opacity-60 transition-all hover:opacity-90"
      >
        {saving ? 'Saving...' : saved ? '✅ Saved!' : '💾 Save Settings'}
      </motion.button>

      {/* Export */}
      <div className={sectionClass} style={sectionStyle}>
        <h2 className="text-sm font-bold uppercase tracking-widest" style={{ color: 'var(--color-muted)' }}>📤 Export Data</h2>
        <p className="text-xs" style={{ color: 'var(--color-muted)' }}>Download a JSON export of all your cycle logs and journal entries.</p>
        <button
          onClick={handleExport}
          className="flex items-center gap-2 px-5 py-3 rounded-xl text-sm font-semibold cursor-pointer transition-all hover:opacity-80"
          style={{ background: 'var(--color-surface-high)', color: 'var(--color-on-surface)', border: '1px solid rgba(255,255,255,0.08)' }}
        >
          <Download size={16} /> Export Health Report (.json)
        </button>
      </div>

      {/* Danger Zone */}
      <div className="card p-6 space-y-4" style={{ background: 'var(--color-surface-elevated)', borderColor: 'rgba(248,113,113,0.2)' }}>
        <div className="flex items-center gap-2">
          <AlertTriangle size={16} style={{ color: 'var(--color-error)' }} />
          <h2 className="text-sm font-bold uppercase tracking-widest" style={{ color: 'var(--color-error)' }}>Danger Zone</h2>
        </div>

        <div className="flex flex-col sm:flex-row gap-3">
          <button
            onClick={handleClearData}
            className="flex items-center gap-2 px-5 py-3 rounded-xl text-sm font-semibold cursor-pointer transition-all hover:opacity-80"
            style={{ background: 'rgba(248,113,113,0.1)', color: 'var(--color-error)', border: '1px solid rgba(248,113,113,0.2)' }}
          >
            <Trash2 size={16} /> Clear All Data
          </button>

          <button
            onClick={onLogout}
            className="flex items-center gap-2 px-5 py-3 rounded-xl text-sm font-semibold cursor-pointer transition-all hover:opacity-80"
            style={{ background: 'var(--color-surface-high)', color: 'var(--color-muted)', border: '1px solid rgba(255,255,255,0.08)' }}
          >
            <LogOut size={16} /> Sign Out
          </button>
        </div>
      </div>
    </div>
  );
}