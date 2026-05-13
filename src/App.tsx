import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Sidebar, ViewType } from '@/src/components/Sidebar';
import { LoginView } from '@/src/views/LoginView';
import { SetupView } from '@/src/views/SetupView';
import { DashboardView } from '@/src/views/DashboardView';
import { HistoryView } from '@/src/views/HistoryView';
import { InsightsView } from '@/src/views/InsightsView';
import { FriendsView } from '@/src/views/FriendsView';
import { SettingsView } from '@/src/views/SettingsView';
import { LogPeriodView } from '@/src/views/LogPeriodView';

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
      return <LogPeriodView key="log" onDone={() => { setShowLogPeriod(false); setCurrentView('dashboard'); }} />;
    }
    switch (currentView) {
      case 'dashboard': return <DashboardView key="dashboard" />;
      case 'history': return <HistoryView key="history" />;
      case 'insights': return <InsightsView key="insights" />;
      case 'friends': return <FriendsView key="friends" />;
      case 'settings': return <SettingsView key="settings" onLogout={handleLogout} />;
      default: return <DashboardView key="dashboard" />;
    }
  };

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
      <Sidebar currentView={currentView} onViewChange={setCurrentView} user={user} onLogPeriod={() => setShowLogPeriod(true)} />
      <main className="flex-1 md:ml-72 min-h-screen px-4 md:px-10 lg:px-16">
        <AnimatePresence mode="wait">
          <motion.div
            key={showLogPeriod ? 'log' : currentView}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.4, ease: "easeOut" }}
            className="pt-4"
          >
            {renderAppContent()}
          </motion.div>
        </AnimatePresence>
        <div className="fixed inset-0 -z-10 opacity-30 pointer-events-none overflow-hidden">
          <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] rounded-full bg-primary-container blur-[120px]" />
          <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] rounded-full bg-secondary-container blur-[100px]" />
          <div className="absolute top-[30%] right-[10%] w-[30%] h-[30%] rounded-full bg-tertiary-fixed blur-[80px]" />
        </div>
      </main>
      {showLogPeriod && (
        <div className="fixed inset-0 bg-black/20 z-40" onClick={() => setShowLogPeriod(false)} />
      )}
    </div>
  );
}
