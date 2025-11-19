import React, { useState } from 'react';
import { GlobalStateProvider, useGlobalState } from './context/GlobalStateContext';
import { Auth } from './components/Auth';
import { Dashboard } from './components/Dashboard';
import { Credits } from './components/Credits';
import { AdminDashboard } from './components/Admin';
import { APP_NAME } from './config';
import { 
  LayoutDashboard, 
  CreditCard, 
  Settings, 
  LogOut, 
  ShieldCheck, 
  Menu, 
  X 
} from 'lucide-react';

// Define available views
type View = 'dashboard' | 'credits' | 'admin';

const MainLayout = () => {
  const { currentUser, logout, isAuthenticated, isLoading } = useGlobalState();
  const [currentView, setCurrentView] = useState<View>('dashboard');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  if (isLoading) {
      return (
          <div className="min-h-screen bg-dark-bg flex items-center justify-center">
              <div className="animate-spin w-8 h-8 border-4 border-brand-500 border-t-transparent rounded-full"></div>
          </div>
      )
  }

  if (!isAuthenticated) {
    return <Auth />;
  }

  const NavItem = ({ view, icon: Icon, label }: { view: View; icon: any; label: string }) => (
    <button
      onClick={() => {
        setCurrentView(view);
        setIsMobileMenuOpen(false);
      }}
      className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${
        currentView === view
          ? 'bg-brand-600 text-white shadow-lg shadow-brand-600/25'
          : 'text-gray-400 hover:bg-white/5 hover:text-gray-200'
      }`}
    >
      <Icon className="w-5 h-5" />
      <span className="font-medium">{label}</span>
    </button>
  );

  return (
    <div className="min-h-screen bg-dark-bg text-gray-100 flex">
      
      {/* Mobile Sidebar Overlay */}
      {isMobileMenuOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-40 md:hidden backdrop-blur-sm"
          onClick={() => setIsMobileMenuOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside 
        className={`fixed md:sticky top-0 left-0 z-50 h-screen w-64 bg-dark-card border-r border-dark-border flex flex-col transition-transform duration-300 transform ${
          isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'
        }`}
      >
        <div className="p-6 border-b border-dark-border flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-brand-600 rounded-lg flex items-center justify-center">
               <span className="font-bold text-white text-lg">S</span>
            </div>
            <span className="text-xl font-bold text-white tracking-tight">{APP_NAME}</span>
          </div>
          <button 
            onClick={() => setIsMobileMenuOpen(false)} 
            className="md:hidden text-gray-400"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        <div className="flex-1 p-4 space-y-2 overflow-y-auto">
          <div className="mb-6 px-4">
             <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Menu</p>
             <NavItem view="dashboard" icon={LayoutDashboard} label="Generator" />
             <NavItem view="credits" icon={CreditCard} label="Buy Credits" />
          </div>

          {currentUser?.role === 'admin' && (
            <div className="mb-6 px-4">
              <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Admin</p>
              <NavItem view="admin" icon={ShieldCheck} label="Dashboard" />
            </div>
          )}
        </div>

        <div className="p-4 border-t border-dark-border bg-dark-bg/50">
           <div className="flex items-center gap-3 px-4 mb-4">
              <div className="w-10 h-10 rounded-full bg-gradient-to-br from-brand-400 to-brand-600 flex items-center justify-center text-white font-bold text-sm">
                {currentUser?.name.charAt(0).toUpperCase()}
              </div>
              <div className="flex-1 min-w-0">
                 <p className="text-sm font-medium text-white truncate">{currentUser?.name}</p>
                 <p className="text-xs text-gray-500 truncate">{currentUser?.email}</p>
              </div>
           </div>
           <button 
             onClick={logout}
             className="w-full flex items-center justify-center gap-2 px-4 py-2 rounded-lg border border-dark-border text-sm text-gray-400 hover:bg-red-500/10 hover:text-red-400 hover:border-red-500/20 transition-all"
           >
             <LogOut className="w-4 h-4" />
             Sign Out
           </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 min-w-0 flex flex-col">
        {/* Header */}
        <header className="sticky top-0 z-30 bg-dark-bg/80 backdrop-blur-xl border-b border-dark-border px-6 py-4 flex items-center justify-between">
           <button 
             onClick={() => setIsMobileMenuOpen(true)} 
             className="md:hidden text-gray-400 hover:text-white"
           >
             <Menu className="w-6 h-6" />
           </button>

           <h1 className="text-xl font-semibold text-white ml-2 md:ml-0">
             {currentView === 'dashboard' && 'Image Generator'}
             {currentView === 'credits' && 'Credits & Pricing'}
             {currentView === 'admin' && 'Admin Dashboard'}
           </h1>

           <div className="flex items-center gap-4">
              <div className="bg-dark-card border border-dark-border px-4 py-2 rounded-full flex items-center gap-2">
                 <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></span>
                 <span className="text-sm font-medium text-gray-300">
                   {currentUser?.credits} Credits
                 </span>
              </div>
           </div>
        </header>

        <div className="flex-1 p-6 md:p-8 overflow-y-auto">
           <div className="max-w-7xl mx-auto">
             {currentView === 'dashboard' && <Dashboard />}
             {currentView === 'credits' && <Credits />}
             {currentView === 'admin' && (
                currentUser?.role === 'admin' ? <AdminDashboard /> : <div className="text-center text-red-500">Access Denied</div>
             )}
           </div>
        </div>
      </main>
    </div>
  );
};

export default function App() {
  return (
    <GlobalStateProvider>
      <MainLayout />
    </GlobalStateProvider>
  );
}