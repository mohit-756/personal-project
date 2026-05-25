import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Sidebar, ViewType } from '@/src/components/Sidebar';
import { LoginView } from '@/src/views/LoginView';
import { SetupView } from '@/src/views/SetupView';
import { DashboardView } from '@/src/views/DashboardView';
import { CalendarView } from '@/src/views/CalendarView';
import { LogPeriodView } from '@/src/views/LogPeriodView';
import { InsightsView } from '@/src/views/InsightsView';
import { JournalView } from '@/src/views/JournalView';
import { DoctorView } from '@/src/views/DoctorView';
import { SettingsView } from '@/src/views/SettingsView';
import {
  LayoutDashboard, CalendarDays, PenLine, BarChart3, BookOpen, Stethoscope, Settings, Moon
} from 'lucide-react';
import { cn } from '@/src/lib/utils';

type AppStage = 'login' | 'setup' | 'app';

export default function App() {
  const [stage, setStage] = useState<AppStage>('login');
  const [currentView, setCurrentView] = useState<ViewType>('dashboard');
  const [user, setUser] = useState<{ id: string; username: string; email: string } | null>(null);

  useEffect(() => {
    const saved = localStorage.getItem('user');
    const token = localStorage.getItem('token');
    if (saved && token) {
      try {
        setUser(JSON.parse(saved));
        setStage('app');
      } catch {
        localStorage.removeItem('user');
        localStorage.removeItem('token');
      }
    }
  }, []);

  const handleLogin = (userData: { id: string; username: string; email: string; token: string }) => {
    localStorage.setItem('token', userData.token);
    localStorage.setItem('user', JSON.stringify({ id: userData.id, username: userData.username, email: userData.email }));
    setUser({ id: userData.id, username: userData.username, email: userData.email });
    // Check if user needs setup (has no cycles yet)
    const cycles = JSON.parse(localStorage.getItem('_cf_cycles') || '[]');
    const userCycles = cycles.filter((c: any) => c.userId === userData.id);
    setStage(userCycles.length === 0 ? 'setup' : 'app');
  };

  const handleSetupComplete = () => setStage('app');

  const handleLogout = () => {
    localStorage.removeItem('user');
    localStorage.removeItem('token');
    setUser(null);
    setStage('login');
    setCurrentView('dashboard');
  };

  const renderView = () => {
    switch (currentView) {
      case 'dashboard': return <DashboardView key="dashboard" />;
      case 'calendar': return <CalendarView key="calendar" />;
      case 'log': return <LogPeriodView key="log" onDone={() => { setCurrentView('dashboard'); window.dispatchEvent(new Event('cycle-logged')); }} />;
      case 'insights': return <InsightsView key="insights" />;
      case 'journal': return <JournalView key="journal" />;
      case 'doctor': return <DoctorView key="doctor" />;
      case 'settings': return <SettingsView key="settings" onLogout={handleLogout} />;
      default: return <DashboardView key="dashboard" />;
    }
  };

  const mobileNavItems = [
    { id: 'dashboard' as ViewType, icon: LayoutDashboard, label: 'Home' },
    { id: 'calendar' as ViewType, icon: CalendarDays, label: 'Calendar' },
    { id: 'log' as ViewType, icon: PenLine, label: 'Log' },
    { id: 'insights' as ViewType, icon: BarChart3, label: 'Insights' },
    { id: 'journal' as ViewType, icon: BookOpen, label: 'Journal' },
    { id: 'doctor' as ViewType, icon: Stethoscope, label: 'Doctor' },
    { id: 'settings' as ViewType, icon: Settings, label: 'Settings' },
  ];

  if (stage === 'login') {
    return (
      <AnimatePresence mode="wait">
        <motion.div key="login" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.4 }}>
          <LoginView onLogin={handleLogin} />
        </motion.div>
      </AnimatePresence>
    );
  }

  if (stage === 'setup') {
    return (
      <AnimatePresence mode="wait">
        <motion.div key="setup" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.4 }}>
          <SetupView onComplete={handleSetupComplete} />
        </motion.div>
      </AnimatePresence>
    );
  }

  return (
    <div className="min-h-screen flex" style={{ background: 'var(--color-bg)' }}>
      {/* Ambient background glows */}
      <div className="fixed inset-0 -z-10 pointer-events-none overflow-hidden">
        <div className="absolute top-[-15%] left-[-5%] w-[40%] h-[40%] rounded-full" style={{ background: 'radial-gradient(circle, rgba(232,121,160,0.07) 0%, transparent 70%)' }} />
        <div className="absolute bottom-[-10%] right-[-5%] w-[35%] h-[35%] rounded-full" style={{ background: 'radial-gradient(circle, rgba(168,85,247,0.07) 0%, transparent 70%)' }} />
      </div>

      {/* Desktop Sidebar */}
      <Sidebar currentView={currentView} onViewChange={setCurrentView} user={user} />

      {/* Mobile Top Header */}
      <header
        className="md:hidden fixed top-0 left-0 right-0 h-14 px-5 flex items-center justify-between z-40"
        style={{ background: 'rgba(20,15,35,0.85)', backdropFilter: 'blur(20px)', borderBottom: '1px solid rgba(255,255,255,0.06)' }}
      >
        <div className="flex items-center gap-2.5">
          <div className="w-7 h-7 rounded-lg gradient-primary flex items-center justify-center">
            <Moon size={15} className="text-white" fill="currentColor" />
          </div>
          <span className="font-display text-lg font-black text-gradient">CycleFlow</span>
        </div>
        {user && (
          <div
            className="w-8 h-8 rounded-full gradient-primary flex items-center justify-center text-white font-bold text-sm"
          >
            {(user.username?.charAt(0) || '?').toUpperCase()}
          </div>
        )}
      </header>

      {/* Main Content */}
      <main className="flex-1 md:ml-72 min-h-screen px-4 md:px-8 lg:px-12">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentView}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.3, ease: 'easeOut' }}
            className="pt-18 md:pt-8 pb-24 md:pb-8"
          >
            {renderView()}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Mobile Bottom Navigation */}
      <nav
        className="fixed bottom-0 left-0 right-0 md:hidden z-50 px-1 py-1.5 flex justify-around items-center"
        style={{ background: 'rgba(20,15,35,0.95)', backdropFilter: 'blur(24px)', borderTop: '1px solid rgba(255,255,255,0.06)' }}
      >
        {mobileNavItems.map(item => {
          const Icon = item.icon;
          const isActive = currentView === item.id;
          const isLog = item.id === 'log';
          return (
            <button
              key={item.id}
              onClick={() => setCurrentView(item.id)}
              className={cn(
                'flex flex-col items-center gap-1 py-1.5 px-2 rounded-xl transition-all cursor-pointer min-w-0',
                isLog ? 'relative' : ''
              )}
              style={isLog ? {
                background: 'linear-gradient(135deg, #e879a0, #a855f7)',
                borderRadius: 14,
                padding: '8px 14px',
              } : undefined}
            >
              <Icon
                size={isLog ? 18 : 20}
                className={isLog ? 'text-white' : ''}
                style={!isLog ? { color: isActive ? 'var(--color-primary)' : 'rgba(252,231,243,0.4)' } : undefined}
              />
              <span
                className="text-[9px] font-semibold leading-none"
                style={{
                  color: isLog ? 'white' : isActive ? 'var(--color-primary)' : 'rgba(252,231,243,0.4)',
                  display: 'block',
                }}
              >
                {item.label}
              </span>
              {isActive && !isLog && (
                <div className="absolute -top-0.5 w-4 h-0.5 rounded-full" style={{ background: 'var(--color-primary)' }} />
              )}
            </button>
          );
        })}
      </nav>
    </div>
  );
}
