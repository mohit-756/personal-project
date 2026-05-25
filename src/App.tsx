import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Sidebar, ViewType } from '@/src/components/Sidebar';
import { LoginView } from '@/src/views/LoginView';
import { SetupView } from '@/src/views/SetupView';
import { DashboardView } from '@/src/views/DashboardView';
import { HistoryView } from '@/src/views/HistoryView';
import { InsightsView } from '@/src/views/InsightsView';
import { DoctorView } from '@/src/views/DoctorView';
import { FriendsView } from '@/src/views/FriendsView';
import { SettingsView } from '@/src/views/SettingsView';
import { LogPeriodView } from '@/src/views/LogPeriodView';
import { 
  LayoutDashboard, History, BarChart3, Settings, 
  Users, Stethoscope, Plus, Droplets 
} from 'lucide-react';
import { cn } from '@/src/lib/utils';

type AppStage = 'login' | 'setup' | 'app';

export default function App() {
  const [stage, setStage] = useState<AppStage>('login');
  const [currentView, setCurrentView] = useState<ViewType>('dashboard');
  const [user, setUser] = useState<{ id: string; username: string; email: string } | null>(null);
  const [showLogPeriod, setShowLogPeriod] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem('user');
    const token = localStorage.getItem('token');
    if (saved && token) {
      try {
        setUser(JSON.parse(saved));
        setStage('app');
      } catch {
        localStorage.clear();
      }
    }
  }, []);

  const handleLogin = (userData: { id: string; username: string; email: string; token: string }) => {
    localStorage.setItem('token', userData.token);
    localStorage.setItem('user', JSON.stringify({ id: userData.id, username: userData.username, email: userData.email }));
    setUser({ id: userData.id, username: userData.username, email: userData.email });
    setStage(userData.username ? 'app' : 'setup');
  };

  const handleSetupComplete = () => setStage('app');

  const handleLogout = () => {
    localStorage.clear();
    setUser(null);
    setStage('login');
  };

  const renderAppContent = () => {
    if (showLogPeriod) {
      return (
        <div className="fixed inset-0 z-[9999]">
          <div className="absolute inset-0 bg-black/40" onClick={() => setShowLogPeriod(false)} />
          <div className="absolute inset-0 flex items-center justify-center p-4 overflow-y-auto">
            <div className="my-8 w-full max-w-2xl">
              <LogPeriodView key="log" onDone={() => { setShowLogPeriod(false); window.location.reload(); }} />
            </div>
          </div>
        </div>
      );
    }
    switch (currentView) {
      case 'dashboard': return <DashboardView key="dashboard" />;
      case 'history': return <HistoryView key="history" />;
      case 'insights': return <InsightsView key="insights" />;
      case 'doctor': return <DoctorView key="doctor" />;
      case 'friends': return <FriendsView key="friends" />;
      case 'settings': return <SettingsView key="settings" onLogout={handleLogout} />;
      default: return <DashboardView key="dashboard" />;
    }
  };

  const mobileNavItems = [
    { id: 'dashboard' as const, icon: LayoutDashboard, label: 'Dashboard' },
    { id: 'history' as const, icon: History, label: 'History' },
    { id: 'insights' as const, icon: BarChart3, label: 'Trends' },
    { id: 'doctor' as const, icon: Stethoscope, label: 'Doctor' },
    { id: 'friends' as const, icon: Users, label: 'Friends' },
    { id: 'settings' as const, icon: Settings, label: 'Settings' },
  ];

  if (stage === 'login') {
    return (
      <AnimatePresence mode="wait">
        <motion.div key="login" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.5 }}>
          <LoginView onLogin={handleLogin} />
        </motion.div>
      </AnimatePresence>
    );
  }

  if (stage === 'setup') {
    return (
      <AnimatePresence mode="wait">
        <motion.div key="setup" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.5 }}>
          <SetupView onComplete={handleSetupComplete} />
        </motion.div>
      </AnimatePresence>
    );
  }

  return (
    <div className="min-h-screen bg-surface flex selection:bg-primary/10 selection:text-primary">
      {/* Desktop Sidebar */}
      <Sidebar currentView={currentView} onViewChange={setCurrentView} user={user} onLogPeriod={() => setShowLogPeriod(true)} />
      
      {/* Mobile Sticky Top Header */}
      <header className="md:hidden fixed top-0 left-0 right-0 h-16 bg-surface/85 backdrop-blur-md border-b border-white/10 px-6 flex items-center justify-between z-40 shadow-xs">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center text-white">
            <Droplets size={18} fill="currentColor" />
          </div>
          <span className="font-display text-xl text-primary font-bold">CycleFlow</span>
        </div>
        {user && (
          <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center text-primary font-bold text-sm border border-primary/10">
            {(user.username?.charAt(0) || '?').toUpperCase()}
          </div>
        )}
      </header>

      {/* Main Content Area */}
      <main className="flex-1 md:ml-72 min-h-screen px-4 md:px-10 lg:px-16">
        <AnimatePresence mode="wait">
          <motion.div
            key={showLogPeriod ? 'log' : currentView}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.4, ease: "easeOut" }}
            className="pt-20 md:pt-4 pb-24 md:pb-4"
          >
            {renderAppContent()}
          </motion.div>
        </AnimatePresence>

        {/* Ambient Blur Graphics */}
        <div className="fixed inset-0 -z-10 opacity-30 pointer-events-none overflow-hidden">
          <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] rounded-full bg-primary-container blur-[120px]" />
          <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] rounded-full bg-secondary-container blur-[100px]" />
          <div className="absolute top-[30%] right-[10%] w-[30%] h-[30%] rounded-full bg-tertiary-fixed blur-[80px]" />
        </div>
      </main>

      {/* Mobile Floating Action Button (FAB) for logging */}
      <button
        onClick={() => setShowLogPeriod(true)}
        className="fixed bottom-20 right-6 md:hidden w-14 h-14 bg-primary text-white rounded-full flex items-center justify-center shadow-xl shadow-primary/30 active:scale-90 hover:scale-[1.05] transition-all z-[998] cursor-pointer"
        aria-label="Log Period"
      >
        <Plus size={26} />
      </button>

      {/* Mobile Sticky Bottom Navigation Bar */}
      <nav className="fixed bottom-0 left-0 right-0 md:hidden bg-surface/90 backdrop-blur-xl border-t border-white/20 px-2 py-2.5 flex justify-around items-center z-[999] shadow-2xl">
        {mobileNavItems.map((item) => {
          const Icon = item.icon;
          const isActive = currentView === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setCurrentView(item.id)}
              className={cn(
                "flex flex-col items-center gap-1.5 py-1.5 px-3 rounded-2xl transition-all cursor-pointer",
                isActive ? "text-primary bg-primary/10 font-bold" : "text-on-surface-variant opacity-75 hover:text-primary/70"
              )}
            >
              <Icon size={20} />
              <span className="text-[10px] tracking-tight">{item.label}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}
