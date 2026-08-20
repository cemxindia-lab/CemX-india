import React, { useState } from 'react';
import { 
  Settings, 
  Database, 
  Copy, 
  Check, 
  Key, 
  Server, 
  ShieldCheck, 
  RefreshCw, 
  Download, 
  Trash2, 
  AlertTriangle,
  FileCode2,
  Cpu,
  Layers
} from 'lucide-react';
import { SUPABASE_SQL_SCHEMA, isSupabaseConfigured } from '../lib/supabase';
import { UserProfile, Plant } from '../types';

interface SettingsModuleProps {
  currentUser: UserProfile | null;
  onSwitchUser: (user: UserProfile) => void;
  availableUsers: UserProfile[];
  onResetToDefaults: () => void;
  isDbLive: boolean;
  onRefreshData: () => void;
}

export const SettingsModule: React.FC<SettingsModuleProps> = ({
  currentUser,
  onSwitchUser,
  availableUsers,
  onResetToDefaults,
  isDbLive,
  onRefreshData
}) => {
  const [copiedSql, setCopiedSql] = useState(false);
  const [resetConfirmOpen, setResetConfirmOpen] = useState(false);

  const handleCopySql = () => {
    navigator.clipboard.writeText(SUPABASE_SQL_SCHEMA);
    setCopiedSql(true);
    setTimeout(() => setCopiedSql(false), 2500);
  };

  return (
    <div className="space-y-6 pb-12">
      
      {/* Top Header */}
      <div className="glass-panel p-5 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-xl sm:text-2xl font-black text-white tracking-tight">
              Settings & Supabase Integration
            </h2>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-[#0F6A3D] text-white">
              Database Sync
            </span>
          </div>
          <p className="text-xs sm:text-sm text-white/60 mt-1">
            Database connection configuration, SQL DDL schema script, security policies, and user permissions.
          </p>
        </div>

        <button
          onClick={onRefreshData}
          className="px-4 py-2.5 rounded-xl bg-[#0F6A3D] hover:bg-[#12804A] text-white text-xs font-bold flex items-center gap-2 transition-all shadow-lg shadow-[#0F6A3D]/30"
        >
          <RefreshCw className="w-4 h-4" />
          <span>Sync State Now</span>
        </button>
      </div>

      {/* Supabase Connection Status Card */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* Connection Status Box */}
        <div className="glass-panel p-6 rounded-2xl space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-xl bg-[#0F6A3D]/20 text-[#0F6A3D] flex items-center justify-center font-bold">
                <Database className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-white">Supabase Connection State</h3>
                <p className="text-xs text-white/50">PostgreSQL Cloud Database Integration</p>
              </div>
            </div>

            <span className={`px-3 py-1 rounded-full text-xs font-bold flex items-center gap-1.5 ${
              isSupabaseConfigured 
                ? 'bg-[#0F6A3D]/20 text-emerald-300 border border-[#0F6A3D]/50' 
                : 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
            }`}>
              <span className="w-2 h-2 rounded-full bg-[#0F6A3D] animate-pulse" />
              {isSupabaseConfigured ? 'Direct Supabase Connected' : 'Persistent Storage Active'}
            </span>
          </div>

          <div className="p-4 rounded-xl bg-black/40 border border-white/5 space-y-2 text-xs">
            <div className="flex items-center justify-between">
              <span className="text-white/50">Primary Table 1:</span>
              <span className="text-white font-mono font-bold">plants</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-white/50">Primary Table 2:</span>
              <span className="text-white font-mono font-bold">stock_entries</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-white/50">Auto-Calculation:</span>
              <span className="text-[#0F6A3D] font-mono font-bold">closing = opening + inward - consumption</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-white/50">Local Fallback:</span>
              <span className="text-white font-mono">localStorage (Auto-Cached)</span>
            </div>
          </div>

          <p className="text-xs text-white/50 leading-relaxed">
            To connect to your direct Supabase project, simply add <code className="text-emerald-300 bg-white/5 px-1 py-0.5 rounded">VITE_SUPABASE_URL</code> and <code className="text-emerald-300 bg-white/5 px-1 py-0.5 rounded">VITE_SUPABASE_ANON_KEY</code> in your environment settings.
          </p>
        </div>

        {/* User Account & Role Switcher */}
        <div className="glass-panel p-6 rounded-2xl space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-xl bg-white/5 text-white/80 flex items-center justify-center font-bold">
                <ShieldCheck className="w-5 h-5 text-[#0F6A3D]" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-white">Active User Profile</h3>
                <p className="text-xs text-white/50">Role-Based Access Control</p>
              </div>
            </div>

            <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-[#0F6A3D]/20 text-[#0F6A3D] border border-[#0F6A3D]/40">
              {currentUser?.role || 'Guest'}
            </span>
          </div>

          <div className="space-y-2">
            <label className="block text-xs font-bold uppercase tracking-wider text-white/60">
              Switch Simulation Account
            </label>
            <div className="space-y-2">
              {availableUsers.map((u) => {
                const isSelected = currentUser?.id === u.id;
                return (
                  <button
                    key={u.id}
                    onClick={() => onSwitchUser(u)}
                    className={`
                      w-full p-3 rounded-xl text-left text-xs flex items-center justify-between transition-all
                      ${isSelected 
                        ? 'bg-[#0F6A3D]/20 border border-[#0F6A3D] text-white' 
                        : 'bg-white/5 hover:bg-white/10 border border-white/5 text-white/70'}
                    `}
                  >
                    <div>
                      <div className="font-bold text-white">{u.name}</div>
                      <div className="text-[10px] text-white/50">{u.email} • {u.role}</div>
                    </div>
                    {isSelected && <Check className="w-4 h-4 text-[#0F6A3D]" />}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

      </div>

      {/* Supabase SQL DDL Schema Box with 1-Click Copy */}
      <div className="glass-panel p-6 rounded-2xl space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-[#0F6A3D] flex items-center justify-center text-white">
              <FileCode2 className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white">Supabase SQL Schema DDL</h3>
              <p className="text-xs text-white/50">
                Run this complete SQL script in your Supabase SQL Editor to initialize tables and security rules
              </p>
            </div>
          </div>

          <button
            onClick={handleCopySql}
            className="px-4 py-2 rounded-xl bg-[#0F6A3D] hover:bg-[#12804A] text-white text-xs font-bold flex items-center gap-2 transition-all shadow-md shadow-[#0F6A3D]/30 self-start sm:self-auto"
          >
            {copiedSql ? <Check className="w-4 h-4 text-white" /> : <Copy className="w-4 h-4" />}
            <span>{copiedSql ? 'Copied to Clipboard!' : 'Copy SQL Script'}</span>
          </button>
        </div>

        {/* Code View */}
        <div className="relative">
          <pre className="p-4 rounded-xl bg-black/70 border border-white/10 text-emerald-300 font-mono text-xs overflow-x-auto max-h-72 leading-relaxed">
            {SUPABASE_SQL_SCHEMA}
          </pre>
        </div>
      </div>

      {/* Danger Zone: Reset Data */}
      <div className="glass-panel p-5 rounded-2xl border-rose-500/20 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h4 className="text-sm font-bold text-rose-400 flex items-center gap-2">
            <AlertTriangle className="w-4 h-4" />
            Reset Database & Local Storage Seed Data
          </h4>
          <p className="text-xs text-white/50 mt-0.5">
            Restores initial default stock entries and the 6 baseline CEMX plants (Mysore, Manipal, Mangalore, Moodbidri, Plant 5, Plant 6).
          </p>
        </div>

        {resetConfirmOpen ? (
          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                onResetToDefaults();
                setResetConfirmOpen(false);
              }}
              className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold transition-all"
            >
              Yes, Reset Everything
            </button>
            <button
              onClick={() => setResetConfirmOpen(false)}
              className="px-3 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs"
            >
              Cancel
            </button>
          </div>
        ) : (
          <button
            onClick={() => setResetConfirmOpen(true)}
            className="px-4 py-2 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/30 text-xs font-bold transition-all flex items-center gap-1.5"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Reset Demo Data</span>
          </button>
        )}
      </div>

    </div>
  );
};
