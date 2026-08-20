import React, { useState, useEffect } from 'react';
import { 
  Building2, 
  Clock, 
  User, 
  ChevronDown, 
  LogOut, 
  ShieldCheck, 
  Database, 
  Menu,
  X,
  LayoutDashboard,
  FileSpreadsheet,
  CalendarCheck,
  Settings,
  Shield
} from 'lucide-react';
import { UserProfile } from '../types';
import { CemXLogo } from './CemXLogo';

export type ActiveTab = 'dashboard' | 'stock-report' | 'monthly-quantity' | 'manage-store';

interface HeaderProps {
  currentTab: ActiveTab;
  onSelectTab: (tab: ActiveTab) => void;
  currentUser: UserProfile | null;
  onLogout: () => void;
  onOpenAuth: () => void;
  onOpenSupabaseModal: () => void;
  isDbLive: boolean;
}

export const Header: React.FC<HeaderProps> = ({
  currentTab,
  onSelectTab,
  currentUser,
  onLogout,
  onOpenAuth,
  onOpenSupabaseModal,
  isDbLive
}) => {
  const [timeStr, setTimeStr] = useState<string>('');
  const [dateStr, setDateStr] = useState<string>('');
  const [profileDropdownOpen, setProfileDropdownOpen] = useState<boolean>(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState<boolean>(false);

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setTimeStr(now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: true }));
      setDateStr(now.toLocaleDateString('en-GB', { weekday: 'short', day: '2-digit', month: 'short', year: 'numeric' }));
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  const navItems: { id: ActiveTab; label: string; icon: React.ReactNode }[] = [
    {
      id: 'dashboard',
      label: 'Dashboard',
      icon: <LayoutDashboard className="w-4 h-4" />
    },
    {
      id: 'stock-report',
      label: 'Stock Report',
      icon: <FileSpreadsheet className="w-4 h-4" />
    },
    {
      id: 'monthly-quantity',
      label: 'Monthly Total Quantity',
      icon: <CalendarCheck className="w-4 h-4" />
    },
    {
      id: 'manage-store',
      label: 'Manage Store',
      icon: <Settings className="w-4 h-4" />
    }
  ];

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200 shadow-xs no-print">
      <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Top Tier: Logo, Brand, Clock, Profile */}
        <div className="h-16 flex items-center justify-between border-b border-slate-100">
          
          {/* Brand Logo & Title */}
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="lg:hidden p-2 rounded-xl text-slate-600 hover:text-slate-900 hover:bg-slate-100 border border-slate-200"
              aria-label="Toggle menu"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>

            <button 
              onClick={() => onSelectTab('dashboard')}
              className="flex items-center gap-3 text-left group cursor-pointer"
              title="CemXindia RMC System"
            >
              <CemXLogo size="md" showTagline={true} />
            </button>
          </div>

          {/* Right Controls: Clock, Storage, User Profile */}
          <div className="flex items-center gap-3 sm:gap-4">
            
            {/* Live Clock */}
            <div className="hidden sm:flex flex-col items-end text-right pr-2">
              <div className="flex items-center gap-1.5 text-xs font-mono font-bold text-slate-900">
                <Clock className="w-3.5 h-3.5 text-[#0F6A3D]" />
                <span>{timeStr || '12:00:00 PM'}</span>
              </div>
              <span className="text-[10px] text-slate-500 font-medium">{dateStr || 'Today'}</span>
            </div>

            {/* Storage Status */}
            <button
              onClick={onOpenSupabaseModal}
              className="hidden md:flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200 text-xs text-slate-700 transition-all cursor-pointer"
              title="Storage Status"
            >
              <Database className="w-3.5 h-3.5 text-[#0F6A3D]" />
              <span className="font-mono text-[11px]">{isDbLive ? 'Live Sync' : 'Local Storage'}</span>
              <span className={`w-2 h-2 rounded-full ${isDbLive ? 'bg-[#0F6A3D] animate-pulse' : 'bg-emerald-500'}`} />
            </button>

            {/* User Profile */}
            <div className="relative">
              {currentUser ? (
                <button
                  onClick={() => setProfileDropdownOpen(!profileDropdownOpen)}
                  className="flex items-center gap-2 p-1.5 pr-2.5 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200 text-left transition-all cursor-pointer"
                >
                  <div className="w-7 h-7 rounded-lg bg-[#0F6A3D] flex items-center justify-center text-white font-bold text-xs">
                    {currentUser.name.charAt(0)}
                  </div>
                  <div className="hidden md:block">
                    <div className="text-xs font-bold text-slate-900 leading-tight">{currentUser.name}</div>
                    <div className="text-[10px] text-[#0F6A3D] font-semibold">{currentUser.role}</div>
                  </div>
                  <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
                </button>
              ) : (
                <button
                  onClick={onOpenAuth}
                  className="px-3.5 py-1.5 rounded-xl bg-[#0F6A3D] hover:bg-[#0D5C34] text-white text-xs font-bold transition-all shadow-sm cursor-pointer"
                >
                  Sign In
                </button>
              )}

              {/* Profile Dropdown */}
              {profileDropdownOpen && currentUser && (
                <div 
                  className="absolute right-0 mt-2 w-60 rounded-2xl bg-white border border-slate-200 p-2 shadow-xl z-50 animate-in fade-in zoom-in-95 duration-100"
                  onClick={() => setProfileDropdownOpen(false)}
                >
                  <div className="p-3 border-b border-slate-100 mb-1">
                    <p className="text-xs font-bold text-slate-900">{currentUser.name}</p>
                    <p className="text-[11px] text-slate-500 truncate">{currentUser.email}</p>
                    <span className="inline-block mt-2 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-[#0F6A3D] border border-emerald-200">
                      {currentUser.role}
                    </span>
                  </div>

                  <button
                    onClick={onOpenAuth}
                    className="w-full text-left px-3 py-2 rounded-xl text-xs text-slate-700 hover:bg-slate-50 flex items-center gap-2 transition-colors cursor-pointer"
                  >
                    <User className="w-3.5 h-3.5 text-[#0F6A3D]" />
                    <span>Switch Role / User</span>
                  </button>

                  <button
                    onClick={onOpenSupabaseModal}
                    className="w-full text-left px-3 py-2 rounded-xl text-xs text-slate-700 hover:bg-slate-50 flex items-center gap-2 transition-colors cursor-pointer"
                  >
                    <Database className="w-3.5 h-3.5 text-[#0F6A3D]" />
                    <span>Cloud Database Sync</span>
                  </button>

                  <div className="border-t border-slate-100 my-1 pt-1">
                    <button
                      onClick={onLogout}
                      className="w-full text-left px-3 py-2 rounded-xl text-xs text-rose-600 hover:bg-rose-50 flex items-center gap-2 transition-colors font-medium cursor-pointer"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      <span>Sign Out</span>
                    </button>
                  </div>
                </div>
              )}
            </div>

          </div>

        </div>

        {/* Bottom Tier: 4 Clean Taskbar Navigation Tabs */}
        <nav className="flex items-center gap-1 sm:gap-2 py-2 overflow-x-auto no-scrollbar">
          {navItems.map((item) => {
            const isActive = currentTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => {
                  onSelectTab(item.id);
                  setMobileMenuOpen(false);
                }}
                className={`px-3.5 sm:px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 whitespace-nowrap transition-all cursor-pointer ${
                  isActive
                    ? 'bg-[#0F6A3D] text-white shadow-sm'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                }`}
              >
                {item.icon}
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Mobile Dropdown Menu for Small Screens */}
        {mobileMenuOpen && (
          <div className="lg:hidden border-t border-slate-100 py-3 space-y-1">
            {navItems.map((item) => {
              const isActive = currentTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    onSelectTab(item.id);
                    setMobileMenuOpen(false);
                  }}
                  className={`w-full text-left px-4 py-2.5 rounded-xl text-xs font-bold flex items-center gap-2.5 transition-all ${
                    isActive
                      ? 'bg-[#0F6A3D] text-white'
                      : 'text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  {item.icon}
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>
        )}

      </div>
    </header>
  );
};
