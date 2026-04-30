import { useState, useEffect } from 'react';
import { Layout, Shield, Camera, Bell, LogOut, Play, Settings, AlertTriangle, CheckCircle, Clock } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import LoginPage from './components/LoginPage';
import SignupPage from './components/SignupPage';
import ManagerDashboard from './components/ManagerDashboard';
import SupervisorDashboard from './components/SupervisorDashboard';
import ManualSetup from './components/ManualSetup';

export default function App() {
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [authView, setAuthView] = useState<'login' | 'signup'>('login');
  const [view, setView] = useState<'dashboard' | 'setup'>('dashboard');

  useEffect(() => {
    (window as any).toggleAuthView = () => {
      setAuthView(prev => prev === 'login' ? 'signup' : 'login');
    };
    
    fetch('/api/me')
      .then(res => res.json())
      .then(data => {
        setUser(data.user);
        setLoading(false);
      });
  }, []);

  const handleLogout = async () => {
    await fetch('/api/logout', { method: 'POST' });
    setUser(null);
  };

  if (loading) return <div className="min-h-screen bg-[#0a0e1a] flex items-center justify-center text-white">Loading...</div>;

  if (!user) {
    if (authView === 'signup') {
      return <SignupPage onBack={() => setAuthView('login')} onSuccess={() => setAuthView('login')} />;
    }
    return <LoginPage onLogin={setUser} />;
  }

  return (
    <div className="min-h-screen bg-[#0a0e1a] text-white flex flex-col font-sans">
      {/* Navigation */}
      <nav className="h-16 border-b border-white/10 bg-[#0d121f] px-6 flex items-center justify-between sticky top-0 z-50">
        <div className="flex items-center gap-3">
          <Shield className="w-8 h-8 text-blue-500" />
          <div>
            <h1 className="font-bold text-lg leading-none">SafeWatch</h1>
            <p className="text-[10px] text-gray-500 uppercase tracking-widest font-medium">PPE Monitor • ABC Manufacturing</p>
          </div>
        </div>

        <div className="flex items-center gap-6">
          <div className="text-right hidden sm:block">
            <p className="text-sm font-medium">{user.email}</p>
            <p className="text-xs text-gray-500 capitalize">{user.role}</p>
          </div>
          <button 
            onClick={handleLogout}
            className="p-2 hover:bg-white/5 rounded-full transition-colors text-gray-400 hover:text-white"
          >
            <LogOut className="w-5 h-5" />
          </button>
        </div>
      </nav>

      {/* Main Content */}
      <main className="flex-1 p-6 overflow-auto">
        <AnimatePresence mode="wait">
          {user.role === 'manager' ? (
            view === 'dashboard' ? (
              <ManagerDashboard user={user} onStartSetup={() => setView('setup')} />
            ) : (
              <ManualSetup onBack={() => setView('dashboard')} onStarted={() => setView('dashboard')} />
            )
          ) : (
            <SupervisorDashboard user={user} />
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}
