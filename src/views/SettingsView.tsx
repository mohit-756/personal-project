import { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { 
  ShieldCheck, Database, Sun, Moon, Fingerprint, Check, Sparkles,
  Download, Heart, LogOut, Key, Eye, EyeOff, HelpCircle
} from 'lucide-react';
import { GlassPanel } from '@/src/components/GlassPanel';
import { cn } from '@/src/lib/utils';
import { api, CycleData } from '@/src/api/client';

interface SettingsViewProps {
  onLogout: () => void;
}

export function SettingsView({ onLogout }: SettingsViewProps) {
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    const saved = localStorage.getItem('theme');
    return (saved as 'light' | 'dark') || 'light';
  });
  const [exporting, setExporting] = useState(false);
  const [apiKey, setApiKey] = useState(() => localStorage.getItem('gemini_api_key') || '');
  const [showKey, setShowKey] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);

  const saveApiKey = () => {
    if (apiKey.trim()) {
      localStorage.setItem('gemini_api_key', apiKey.trim());
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 2000);
    } else {
      localStorage.removeItem('gemini_api_key');
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 2000);
    }
  };

  useEffect(() => {
    localStorage.setItem('theme', theme);
    document.documentElement.classList.toggle('dark', theme === 'dark');
  }, [theme]);

  const exportData = async () => {
    setExporting(true);
    try {
      const cycles = await api.getCycles();
      const csv = generateCSV(cycles);
      downloadCSV(csv, 'cycle-data.csv');
    } finally {
      setExporting(false);
    }
  };

  const generateCSV = (cycles: CycleData[]): string => {
    const headers = ['Start Date', 'End Date', 'Flow', 'Cramps', 'Mood', 'Energy', 'Headache', 'Bloating', 'Breast Tenderness', 'Acne', 'Cravings', 'Sleep Quality', 'Notes'];
    const rows = cycles.map(c => [
      c.startDate,
      c.endDate || '',
      c.flow,
      c.symptoms?.cramps || '',
      c.symptoms?.mood || '',
      c.symptoms?.energy || '',
      c.symptoms?.headache || '',
      c.symptoms?.bloating ? 'Yes' : '',
      c.symptoms?.breastTenderness ? 'Yes' : '',
      c.symptoms?.acne ? 'Yes' : '',
      c.symptoms?.cravings ? 'Yes' : '',
      c.symptoms?.sleepQuality || '',
      (c.notes || '').replace(/,/g, ';'),
    ]);
    return [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
  };

  const downloadCSV = (content: string, filename: string) => {
    const blob = new Blob([content], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = filename;
    link.click();
  };

  return (
    <div className="flex-1 w-full max-w-7xl mx-auto space-y-12 pb-20">
      <header>
        <motion.h2 initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="font-display text-4xl text-on-surface mb-2">
          Settings
        </motion.h2>
        <p className="text-on-surface-variant text-lg max-w-2xl">
          Tailor your experience and protect your data.
        </p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <section className="col-span-12 lg:col-span-7 space-y-8">
          <GlassPanel className="p-8">
            <div className="flex items-center gap-3 mb-6">
              <div className="bg-secondary/10 p-2 rounded-xl text-secondary"><Sparkles size={24} /></div>
              <h3 className="font-display text-2xl text-on-surface">Theme & Display</h3>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <button onClick={() => setTheme('light')} className={cn("flex flex-col items-center justify-center p-6 rounded-2xl border-2 transition-all cursor-pointer", theme === 'light' ? "border-primary bg-primary/5" : "border-transparent bg-surface-container-low hover:bg-surface-container")}>
                <Sun className={cn("mb-3", theme === 'light' ? "text-primary" : "text-on-surface-variant")} size={28} />
                <span className={cn("font-bold text-sm", theme === 'light' ? "text-primary" : "text-on-surface-variant")}>Light Mode</span>
              </button>
              <button onClick={() => setTheme('dark')} className={cn("flex flex-col items-center justify-center p-6 rounded-2xl border-2 transition-all cursor-pointer", theme === 'dark' ? "border-primary bg-primary/5" : "border-transparent bg-surface-container-low hover:bg-surface-container")}>
                <Moon className={cn("mb-3", theme === 'dark' ? "text-primary" : "text-on-surface-variant")} size={28} />
                <span className={cn("font-bold text-sm", theme === 'dark' ? "text-primary" : "text-on-surface-variant")}>Dark Mode</span>
              </button>
            </div>
          </GlassPanel>

          <GlassPanel className="p-8">
            <div className="flex items-center gap-3 mb-6">
              <div className="bg-primary/10 p-2 rounded-xl text-primary"><Download size={24} /></div>
              <h3 className="font-display text-2xl text-on-surface">Data Export</h3>
            </div>
            <p className="text-on-surface-variant mb-4">Download your cycle data for doctor visits or backup.</p>
            <button onClick={exportData} disabled={exporting} className="w-full py-4 rounded-2xl bg-primary/10 text-primary font-bold hover:bg-primary/20 transition-colors cursor-pointer flex items-center justify-center gap-2 disabled:opacity-50">
              <Download size={20} /> {exporting ? 'Exporting...' : 'Export as CSV'}
            </button>
          </GlassPanel>

          <GlassPanel className="p-8 bg-gradient-to-br from-white/60 to-primary-container/5">
            <div className="flex items-center gap-3 mb-6">
              <div className="bg-primary/10 p-2 rounded-xl text-primary"><Key size={24} /></div>
              <h3 className="font-display text-2xl text-on-surface">AI Doctor Consultant</h3>
            </div>
            <p className="text-on-surface-variant text-sm mb-4">
              Enter a free Google Gemini API Key to activate premium unscripted medical and symptom chats with Dr. Elena, MD.
            </p>
            
            <div className="relative mb-4 flex gap-2">
              <div className="relative flex-1">
                <input
                  type={showKey ? 'text' : 'password'}
                  placeholder="Paste your API key (AIzaSy...)"
                  value={apiKey}
                  onChange={(e) => setApiKey(e.target.value)}
                  className="w-full pl-4 pr-12 py-3.5 bg-surface-container-low border-none rounded-xl soft-inset text-on-surface text-sm outline-hidden"
                />
                <button
                  type="button"
                  onClick={() => setShowKey(!showKey)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-on-surface-variant/60 hover:text-primary transition-colors cursor-pointer"
                >
                  {showKey ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
              <button
                onClick={saveApiKey}
                className="px-6 bg-primary text-white font-bold rounded-xl hover:brightness-110 active:scale-95 transition-all text-sm cursor-pointer shrink-0"
              >
                {saveSuccess ? 'Saved!' : 'Save'}
              </button>
            </div>

            <div className="flex items-center gap-1.5 text-xs text-on-surface-variant opacity-75 mt-3">
              <HelpCircle size={14} className="text-secondary" />
              <span>
                Don't have a key? Get one for free at{' '}
                <a
                  href="https://aistudio.google.com/"
                  target="_blank"
                  rel="noreferrer"
                  className="text-primary font-bold hover:underline"
                >
                  Google AI Studio
                </a>
              </span>
            </div>
          </GlassPanel>
        </section>

        <section className="col-span-12 lg:col-span-5 space-y-8">
          <GlassPanel className="p-8 border-t-4 border-t-tertiary">
            <div className="flex items-center gap-3 mb-6">
              <div className="bg-tertiary/10 p-2 rounded-xl text-tertiary"><ShieldCheck size={24} /></div>
              <h3 className="font-display text-2xl text-on-surface">Privacy Shield</h3>
            </div>
            <div className="text-center mb-6">
              <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-surface-container-low mb-4 relative ring-6 ring-tertiary/5">
                <Fingerprint size={40} className="text-tertiary" />
                <div className="absolute -top-1 -right-1 w-6 h-6 bg-on-tertiary-fixed-variant rounded-full flex items-center justify-center border-2 border-white">
                  <Check size={14} className="text-white" />
                </div>
              </div>
              <p className="font-bold text-on-surface">Your Data is Private</p>
              <p className="text-xs text-on-surface-variant mt-1 font-medium opacity-60 italic">All data stored securely on your device.</p>
            </div>
          </GlassPanel>

          <GlassPanel className="p-8">
            <div className="flex items-center gap-3 mb-4">
              <div className="bg-surface-container p-2 rounded-xl text-on-surface-variant"><Database size={24} /></div>
              <h3 className="font-display text-2xl text-on-surface">Account</h3>
            </div>
            <div className="space-y-4">
              <button onClick={onLogout} className="w-full py-4 rounded-2xl border border-error/30 text-error font-bold hover:bg-error/5 transition-colors cursor-pointer flex items-center justify-center gap-2">
                <LogOut size={20} /> Sign Out
              </button>
            </div>
          </GlassPanel>
        </section>
      </div>

      <footer className="mt-20 flex flex-col items-center justify-center text-center opacity-40 hover:opacity-100 transition-opacity duration-500">
        <Heart className="text-primary mb-3" size={20} fill="currentColor" />
        <p className="text-xs font-bold text-primary">CycleFlow - Designed for your well-being</p>
      </footer>
    </div>
  );
}