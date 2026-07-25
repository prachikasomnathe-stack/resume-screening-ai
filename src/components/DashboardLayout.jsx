import React, { useState } from 'react';
import { Outlet, useNavigate, useLocation, Link } from 'react-router-dom';
import { ErrorBoundary } from './ErrorBoundary';
import { 
  Sparkles, 
  LayoutDashboard, 
  Briefcase, 
  FileText, 
  GitCompare, 
  Settings, 
  BarChart3, 
  LogOut, 
  Bell, 
  Menu, 
  X, 
  Database, 
  UserCheck,
  CheckCheck
} from 'lucide-react';
import { useApp } from '../context/AppContext';

export const DashboardLayout = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { 
    currentUser, 
    logout, 
    notifications, 
    markNotificationRead, 
    clearNotifications
  } = useApp();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [notifDropdownOpen, setNotifDropdownOpen] = useState(false);

  const navigation = [
    { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
    { name: 'Job Openings', path: '/dashboard/jobs', icon: Briefcase },
    { name: 'Resume Screening', path: '/dashboard/screener', icon: FileText },
    { name: 'Compare Candidates', path: '/dashboard/compare', icon: GitCompare },
    { name: 'Reports & Export', path: '/dashboard/reports', icon: BarChart3 },
    { name: 'Account Settings', path: '/dashboard/settings', icon: Settings },
  ];

  const unreadNotifs = notifications.filter(n => !n.read);

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  const getPageTitle = () => {
    const active = navigation.find(n => n.path === location.pathname);
    if (active) return active.name;
    if (location.pathname.startsWith('/dashboard/candidates/')) return 'Candidate Details';
    return 'Workspace Dashboard';
  };

  return (
    <div className="bg-[#0B0F19] text-gray-100 min-h-screen flex overflow-hidden">
      {/* Sidebar - Desktop */}
      <aside className="hidden md:flex md:flex-col md:w-64 flex-shrink-0 bg-[#0E1220]/75 border-r border-[#272D4D]/60 backdrop-blur-md relative z-20">
        {/* Branding header */}
        <div className="h-16 flex items-center px-6 border-b border-[#272D4D]/40">
          <Link to="/dashboard" className="flex items-center gap-3">
            <div className="relative flex items-center justify-center w-8 h-8 rounded-lg bg-white shadow-[0_0_15px_rgba(168,85,247,0.4)] border border-white/10 overflow-hidden group p-0.5">
              <img src="/logo.jpg" alt="TalentScan AI Logo" className="w-full h-full object-contain rounded-md" />
            </div>
            <div>
              <span className="font-extrabold text-md tracking-tight text-white">TalentScan</span>
              <span className="text-cyan-400 font-bold text-md ml-0.5">AI</span>
            </div>
          </Link>
        </div>

        {/* Navigation list */}
        <nav className="flex-1 px-4 py-6 space-y-2 overflow-y-auto">
          {navigation.map((item) => {
            const isActive = location.pathname === item.path;
            const Icon = item.icon;
            return (
              <Link
                key={item.name}
                to={item.path}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all duration-200 cursor-pointer ${
                  isActive 
                    ? 'bg-gradient-to-r from-purple-600/20 to-indigo-600/10 text-white border-l-3 border-purple-500 shadow-inner'
                    : 'text-gray-400 hover:text-white hover:bg-gray-800/25'
                }`}
              >
                <Icon className={`w-4.5 h-4.5 ${isActive ? 'text-purple-400' : ''}`} />
                {item.name}
              </Link>
            );
          })}
        </nav>

        {/* Footer drawer */}
        <div className="p-4 border-t border-[#272D4D]/40 bg-[#070A10]/50">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-purple-600/20 text-purple-400 font-extrabold text-sm flex items-center justify-center border border-purple-500/20">
                {currentUser?.avatar_url || currentUser?.full_name?.substring(0,2).toUpperCase() || 'ER'}
              </div>
              <div className="overflow-hidden w-28">
                <h5 className="text-sm font-bold text-white truncate leading-tight">{currentUser?.full_name || 'Emma Recruit'}</h5>
                <span className="text-gray-500 text-[10px] uppercase font-bold tracking-wider">{currentUser?.role || 'Recruiter'}</span>
              </div>
            </div>
            <button 
              onClick={handleLogout}
              className="p-2 rounded-lg text-gray-500 hover:text-red-400 hover:bg-red-950/20 transition cursor-pointer"
              title="Sign Out"
            >
              <LogOut className="w-4.5 h-4.5" />
            </button>
          </div>
        </div>
      </aside>

      {/* Sidebar - Mobile Menu drawer overlay */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 bg-black/60 z-40 md:hidden backdrop-blur-sm" onClick={() => setMobileMenuOpen(false)}>
          <div className="w-64 h-full bg-[#0E1220] border-r border-[#272D4D]/60 flex flex-col p-6 space-y-6" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <img src="/logo.jpg" alt="Logo" className="w-6 h-6 rounded-md bg-white p-0.5 shadow-md" />
                <span className="font-extrabold text-white">TalentScan AI</span>
              </div>
              <button onClick={() => setMobileMenuOpen(false)}>
                <X className="w-5 h-5 text-gray-400 hover:text-white" />
              </button>
            </div>
            <nav className="flex-1 space-y-2">
              {navigation.map((item) => {
                const isActive = location.pathname === item.path;
                const Icon = item.icon;
                return (
                  <Link
                    key={item.name}
                    to={item.path}
                    onClick={() => setMobileMenuOpen(false)}
                    className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition ${
                      isActive 
                        ? 'bg-purple-600/15 text-white border-l-3 border-purple-500'
                        : 'text-gray-400 hover:text-white'
                    }`}
                  >
                    <Icon className="w-4.5 h-4.5" />
                    {item.name}
                  </Link>
                );
              })}
            </nav>
            <button 
              onClick={handleLogout}
              className="w-full py-3 rounded-xl bg-red-950/20 border border-red-900/30 text-sm font-bold text-red-400 flex items-center justify-center gap-2"
            >
              <LogOut className="w-4.5 h-4.5" /> Sign Out
            </button>
          </div>
        </div>
      )}

      {/* Main Panel Shell */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Header Bar */}
        <header className="h-16 flex-shrink-0 bg-[#0B0F19]/80 border-b border-[#272D4D]/60 backdrop-blur-md flex items-center justify-between px-6 z-10">
          <div className="flex items-center gap-3">
            <button 
              onClick={() => setMobileMenuOpen(true)}
              className="p-1.5 rounded-lg border border-[#272D4D] text-gray-400 hover:text-white md:hidden cursor-pointer"
            >
              <Menu className="w-5 h-5" />
            </button>
            <h1 className="text-lg font-bold text-white tracking-wide">{getPageTitle()}</h1>
          </div>

          <div className="flex items-center gap-4">
            {/* DB status badge */}
            <div className="hidden sm:block">
              <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-green-500/20 bg-green-950/20 text-xs font-semibold text-green-400 shadow-inner">
                <span className="w-2 h-2 rounded-full bg-green-400 animate-ping" />
                <Database className="w-3.5 h-3.5" /> Supabase Live
              </div>
            </div>

            {/* Notifications Trigger */}
            <div className="relative">
              <button 
                onClick={() => setNotifDropdownOpen(!notifDropdownOpen)}
                className="p-2 rounded-xl border border-[#272D4D] text-gray-400 hover:text-white hover:bg-gray-800/30 transition cursor-pointer relative"
              >
                <Bell className="w-4.5 h-4.5" />
                {unreadNotifs.length > 0 && (
                  <span className="absolute top-1 right-1 w-2.5 h-2.5 rounded-full bg-purple-500 border-2 border-[#0B0F19]" />
                )}
              </button>

              {/* Dropdown Overlay */}
              {notifDropdownOpen && (
                <>
                  <div className="fixed inset-0 z-20" onClick={() => setNotifDropdownOpen(false)} />
                  <div className="absolute right-0 mt-3 w-80 rounded-2xl border border-[#272D4D] bg-[#171B2E] p-4 shadow-2xl z-30 animate-fade-in">
                    <div className="flex items-center justify-between border-b border-[#272D4D]/60 pb-3 mb-3">
                      <span className="text-sm font-bold text-white">Notifications ({unreadNotifs.length})</span>
                      {unreadNotifs.length > 0 && (
                        <button 
                          onClick={clearNotifications}
                          className="text-xs font-semibold text-purple-400 hover:text-purple-300 flex items-center gap-1 cursor-pointer"
                        >
                          <CheckCheck className="w-3.5 h-3.5" /> Clear All
                        </button>
                      )}
                    </div>
                    <div className="max-h-60 overflow-y-auto space-y-2 pr-1">
                      {notifications.length > 0 ? (
                        notifications.map((notif) => (
                          <div 
                            key={notif.id}
                            onClick={() => markNotificationRead(notif.id)}
                            className={`p-2.5 rounded-xl border transition cursor-pointer text-left ${
                              notif.read 
                                ? 'bg-transparent border-[#272D4D]/20 opacity-60' 
                                : 'bg-[#0E1220]/60 border-purple-500/20 hover:border-purple-500/40'
                            }`}
                          >
                            <div className="flex items-center justify-between mb-1">
                              <span className="text-xs font-bold text-white truncate max-w-40">{notif.title}</span>
                              <span className="text-[10px] text-gray-500">
                                {new Date(notif.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                              </span>
                            </div>
                            <p className="text-gray-400 text-xs leading-relaxed">{notif.message}</p>
                          </div>
                        ))
                      ) : (
                        <div className="text-center py-6 text-xs text-gray-500">
                          No notifications to display.
                        </div>
                      )}
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>
        </header>

        {/* Scrollable Workspace Container */}
        <main className="flex-1 overflow-y-auto p-6 md:p-8">
          <ErrorBoundary>
            <Outlet />
          </ErrorBoundary>
        </main>
      </div>
    </div>
  );
};
