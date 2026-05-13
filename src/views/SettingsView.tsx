import { motion } from 'motion/react';
import { 
  Bell, ShieldCheck, Database, Sun, Moon, Fingerprint, Check, Sparkles,
  Repeat, Droplets, Edit, Heart, LogOut
} from 'lucide-react';
import { GlassPanel } from '@/src/components/GlassPanel';
import { cn } from '@/src/lib/utils';
import { useState } from 'react';

interface SettingsViewProps {
  onLogout: () => void;
}

export function SettingsView({ onLogout }: SettingsViewProps) {
  const [theme, setTheme] = useState<'light' | 'dark'>('light');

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
            <div className="flex items-center gap-3 mb-8">
              <div className="bg-primary/10 p-2 rounded-xl text-primary"><Bell size={24} /></div>
              <h3 className="font-display text-2xl text-on-surface">Notifications</h3>
            </div>
            <div className="space-y-4">
              <NotificationItem icon={Repeat} title="Period Reminders" description="Get notified before your next cycle starts" action={<Toggle active />} />
              <NotificationItem icon={Droplets} title="Fertility Alerts" description="Insights on your high-fertility window" action={<Toggle active={false} />} />
              <NotificationItem icon={Edit} title="Daily Logging Reminders" description="A gentle nudge to track your symptoms" action={<Toggle active />} />
            </div>
          </GlassPanel>

          <GlassPanel className="p-8">
            <div className="flex items-center gap-3 mb-8">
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
        </section>

        <section className="col-span-12 lg:col-span-5 space-y-8">
          <GlassPanel className="p-8 border-t-4 border-t-tertiary">
            <div className="flex items-center gap-3 mb-8">
              <div className="bg-tertiary/10 p-2 rounded-xl text-tertiary"><ShieldCheck size={24} /></div>
              <h3 className="font-display text-2xl text-on-surface">Privacy Shield</h3>
            </div>
            <div className="text-center mb-10">
              <div className="inline-flex items-center justify-center w-24 h-24 rounded-full bg-surface-container-low mb-4 relative ring-8 ring-tertiary/5">
                <Fingerprint size={48} className="text-tertiary" />
                <div className="absolute -top-1 -right-1 w-7 h-7 bg-on-tertiary-fixed-variant rounded-full flex items-center justify-center border-2 border-white">
                  <Check size={16} className="text-white" />
                </div>
              </div>
              <p className="font-bold text-on-surface">Data Encrypted</p>
              <p className="text-xs text-on-surface-variant mt-1 font-medium opacity-60 italic">Your data is stored securely.</p>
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
        <p className="text-xs font-bold text-primary">CycleFlow — Designed for your well-being</p>
      </footer>
    </div>
  );
}

function NotificationItem({ icon: Icon, title, description, action }: any) {
  return (
    <div className="flex items-center justify-between p-5 bg-white/40 rounded-2xl border border-white/60">
      <div className="flex items-center gap-5">
        <Icon className="text-on-surface-variant" size={24} />
        <div>
          <p className="font-bold text-on-surface">{title}</p>
          <p className="text-xs text-on-surface-variant font-medium opacity-60">{description}</p>
        </div>
      </div>
      {action}
    </div>
  );
}

function Toggle({ active }: { active: boolean }) {
  const [isOn, setIsOn] = useState(active);
  return (
    <button onClick={() => setIsOn(!isOn)} className={cn("w-12 h-6 rounded-full relative transition-colors duration-300 cursor-pointer", isOn ? "bg-primary" : "bg-surface-container-highest")}>
      <motion.div animate={{ x: isOn ? 26 : 2 }} className="absolute top-1 w-4 h-4 bg-white rounded-full shadow-sm" />
    </button>
  );
}
