import { motion } from 'motion/react';
import { LayoutDashboard, History, BarChart3, Settings, Droplets, Plus, Users, Stethoscope } from 'lucide-react';
import { cn } from '@/src/lib/utils';

export type ViewType = 'dashboard' | 'history' | 'insights' | 'doctor' | 'friends' | 'settings';

interface SidebarProps {
  currentView: ViewType;
  onViewChange: (view: ViewType) => void;
  user: { id: string; username: string; email: string } | null;
  onLogPeriod: () => void;
}

export function Sidebar({ currentView, onViewChange, user, onLogPeriod }: SidebarProps) {
  const navItems: { id: ViewType; icon: React.ComponentType<{ size?: number }>; label: string }[] = [
    { id: 'dashboard', icon: LayoutDashboard, label: 'Dashboard' },
    { id: 'history', icon: History, label: 'History' },
    { id: 'insights', icon: BarChart3, label: 'Insights' },
    { id: 'doctor', icon: Stethoscope, label: "Doctor's Advice" },
    { id: 'friends', icon: Users, label: 'Friends' },
    { id: 'settings', icon: Settings, label: 'Settings' },
  ];

  return (
    <aside className="fixed left-0 top-0 h-full w-72 bg-surface/80 backdrop-blur-3xl border-r border-white/20 shadow-xl flex flex-col py-8 hidden md:flex z-50">
      <div className="px-8 mb-12">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center text-white">
            <Droplets size={24} fill="currentColor" />
          </div>
          <div>
            <h1 className="font-display text-2xl text-primary leading-none">CycleFlow</h1>
            <p className="text-xs text-on-surface-variant font-semibold mt-1 opacity-70">Empathetic tracking</p>
          </div>
        </div>
      </div>

      <nav className="flex-1 px-4 space-y-2">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = currentView === item.id;
          return (
            <button
              key={item.id}
              onClick={() => onViewChange(item.id)}
              className={cn(
                "w-full flex items-center gap-4 px-6 py-4 rounded-full transition-all group cursor-pointer",
                isActive
                  ? "bg-primary-container text-on-primary-container font-bold"
                  : "text-on-surface-variant hover:bg-secondary-container/50"
              )}
            >
              <Icon size={22} className={cn(isActive ? "text-primary" : "text-on-surface-variant")} />
              <span className="font-sans text-base">{item.label}</span>
            </button>
          );
        })}
      </nav>

      <div className="mt-auto px-6 space-y-6">
        <button
          onClick={onLogPeriod}
          className="w-full bg-primary text-white rounded-full py-4 font-bold shadow-lg shadow-primary/20 hover:scale-[1.02] active:scale-95 transition-all cursor-pointer flex items-center justify-center gap-2"
        >
          <Plus size={20} />
          Log Period
        </button>

        {user && (
          <div className="flex items-center gap-4 px-2 py-4 border-t border-white/10">
            <div className="w-12 h-12 rounded-full bg-primary/20 flex items-center justify-center text-primary font-bold text-lg border-2 border-primary/20">
              {(user.username?.charAt(0) || '?').toUpperCase()}
            </div>
            <div>
              <p className="text-sm font-bold text-on-surface">{user.username}</p>
              <p className="text-xs text-on-surface-variant font-semibold">CycleFlow</p>
            </div>
          </div>
        )}
      </div>
    </aside>
  );
}
