import React from 'react';
import { motion } from 'motion/react';
import { LayoutDashboard, CalendarDays, PenLine, BarChart3, BookOpen, Stethoscope, Settings, Moon } from 'lucide-react';
import { cn } from '@/src/lib/utils';

export type ViewType = 'dashboard' | 'calendar' | 'log' | 'insights' | 'journal' | 'doctor' | 'settings';

interface SidebarProps {
  currentView: ViewType;
  onViewChange: (view: ViewType) => void;
  user: { id: string; username: string; email: string } | null;
}

const NAV_ITEMS: { id: ViewType; icon: React.ComponentType<{ size?: number; className?: string }>; label: string }[] = [
  { id: 'dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { id: 'calendar', icon: CalendarDays, label: 'Calendar' },
  { id: 'log', icon: PenLine, label: 'Log Today' },
  { id: 'insights', icon: BarChart3, label: 'Insights' },
  { id: 'journal', icon: BookOpen, label: 'Journal' },
  { id: 'doctor', icon: Stethoscope, label: "Doctor's Advice" },
  { id: 'settings', icon: Settings, label: 'Settings' },
];

export function Sidebar({ currentView, onViewChange, user }: SidebarProps) {
  return (
    <aside
      className="fixed left-0 top-0 h-full w-72 flex-col py-8 hidden md:flex z-50"
      style={{
        background: 'var(--color-surface)',
        borderRight: '1px solid rgba(255,255,255,0.06)',
        boxShadow: '4px 0 24px rgba(0,0,0,0.3)',
      }}
    >
      {/* Logo */}
      <div className="px-8 mb-10">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl gradient-primary flex items-center justify-center">
            <Moon size={20} className="text-white" fill="currentColor" />
          </div>
          <div>
            <h1 className="font-display text-2xl font-black text-gradient leading-none">CycleFlow</h1>
            <p className="text-[11px] mt-0.5 font-medium" style={{ color: 'var(--color-muted)' }}>Empathetic tracking</p>
          </div>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-4 space-y-1">
        {NAV_ITEMS.map(item => {
          const Icon = item.icon;
          const isActive = currentView === item.id;
          const isLog = item.id === 'log';
          return (
            <motion.button
              key={item.id}
              whileTap={{ scale: 0.97 }}
              onClick={() => onViewChange(item.id)}
              className={cn(
                'w-full flex items-center gap-3.5 px-5 py-3.5 rounded-2xl transition-all cursor-pointer text-left font-medium text-sm',
                isLog && !isActive && 'mt-2'
              )}
              style={isActive
                ? {
                  background: 'linear-gradient(135deg, rgba(232,121,160,0.2), rgba(168,85,247,0.2))',
                  color: 'var(--color-primary)',
                  border: '1px solid rgba(232,121,160,0.3)',
                  boxShadow: '0 0 20px rgba(232,121,160,0.1)',
                }
                : isLog
                ? {
                  background: 'linear-gradient(135deg, #e879a0, #a855f7)',
                  color: 'white',
                  fontWeight: 700,
                }
                : {
                  color: 'var(--color-muted)',
                  border: '1px solid transparent',
                }
              }
            >
              <Icon
                size={18}
                className={isActive ? 'text-primary' : isLog ? 'text-white' : ''}
              />
              <span>{item.label}</span>
              {isActive && !isLog && (
                <div className="ml-auto w-1.5 h-1.5 rounded-full" style={{ background: 'var(--color-primary)' }} />
              )}
            </motion.button>
          );
        })}
      </nav>

      {/* User section */}
      {user && (
        <div className="mx-4 p-4 rounded-2xl mt-4" style={{ background: 'var(--color-surface-elevated)', border: '1px solid rgba(255,255,255,0.06)' }}>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl gradient-primary flex items-center justify-center text-white font-display text-lg font-black flex-shrink-0">
              {(user.username?.charAt(0) || '?').toUpperCase()}
            </div>
            <div className="min-w-0">
              <p className="text-sm font-bold truncate" style={{ color: 'var(--color-on-surface)' }}>{user.username}</p>
              <p className="text-xs truncate" style={{ color: 'var(--color-muted)' }}>{user.email}</p>
            </div>
          </div>
        </div>
      )}
    </aside>
  );
}
