import React, { useState } from 'react';
import { 
  Database, 
  X, 
  Copy, 
  Check, 
  Server, 
  ExternalLink,
  ShieldCheck,
  Zap,
  Code2
} from 'lucide-react';
import { isSupabaseConfigured } from '../lib/supabase';

interface SupabaseModalProps {
  isOpen: boolean;
  onClose: () => void;
  isDbLive: boolean;
}

export const SupabaseModal: React.FC<SupabaseModalProps> = ({
  isOpen,
  onClose,
  isDbLive
}) => {
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  const sqlScript = `-- CEMX INDIA - Production RMC Database Schema
-- Run this in your Supabase SQL Editor to provision tables

-- 1. Plants Directory
CREATE TABLE IF NOT EXISTS public.plants (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  code TEXT NOT NULL UNIQUE,
  location TEXT NOT NULL,
  status TEXT DEFAULT 'active',
  capacity_m3_hr NUMERIC DEFAULT 90,
  contact_person TEXT,
  phone TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. Daily Material Stock Entries
CREATE TABLE IF NOT EXISTS public.stock_entries (
  id TEXT PRIMARY KEY,
  plant_id TEXT REFERENCES public.plants(id) ON DELETE CASCADE,
  date DATE NOT NULL,
  material TEXT NOT NULL,
  opening NUMERIC DEFAULT 0,
  inward NUMERIC DEFAULT 0,
  consumption NUMERIC DEFAULT 0,
  closing NUMERIC DEFAULT 0,
  unit TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. Enable Row Level Security (RLS)
ALTER TABLE public.plants ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.stock_entries ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow public read access" ON public.plants FOR SELECT USING (true);
CREATE POLICY "Allow public all access" ON public.plants FOR ALL USING (true);

CREATE POLICY "Allow public read access" ON public.stock_entries FOR SELECT USING (true);
CREATE POLICY "Allow public all access" ON public.stock_entries FOR ALL USING (true);`;

  const copySql = () => {
    navigator.clipboard.writeText(sqlScript);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs animate-in fade-in duration-150">
      <div className="bg-white border border-slate-200 rounded-2xl w-full max-w-2xl overflow-hidden shadow-2xl">
        
        {/* Header */}
        <div className="p-5 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[#0F6A3D] flex items-center justify-center text-white font-bold shadow-sm">
              <Database className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-black text-slate-900">Database & Cloud Persistence</h3>
              <p className="text-xs text-slate-500">PostgreSQL Schema & Connection Telemetry</p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-200/50 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-4 max-h-[75vh] overflow-y-auto">
          
          {/* Status card */}
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className={`w-3 h-3 rounded-full ${isDbLive ? 'bg-[#0F6A3D] animate-ping' : 'bg-emerald-500'}`} />
              <div>
                <div className="text-xs font-bold text-slate-900">
                  {isDbLive ? 'Supabase Connected' : 'Local Storage Engine Active'}
                </div>
                <div className="text-[11px] text-slate-500">
                  {isDbLive 
                    ? 'Real-time multi-device database synchronization enabled.' 
                    : 'Changes persist locally on your browser. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to sync across devices.'}
                </div>
              </div>
            </div>
          </div>

          {/* SQL Schema Preview */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-black uppercase tracking-wider text-slate-600 flex items-center gap-1.5">
                <Code2 className="w-3.5 h-3.5 text-[#0F6A3D]" /> SQL Schema
              </span>
              <button
                onClick={copySql}
                className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold flex items-center gap-1 transition-all cursor-pointer"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-[#0F6A3D]" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? 'Copied' : 'Copy SQL'}</span>
              </button>
            </div>

            <pre className="p-3.5 rounded-xl bg-slate-900 text-emerald-400 font-mono text-[11px] overflow-x-auto border border-slate-800 leading-relaxed max-h-56">
              {sqlScript}
            </pre>
          </div>

        </div>

        {/* Footer */}
        <div className="p-4 bg-slate-50 border-t border-slate-200 flex items-center justify-end">
          <button
            onClick={onClose}
            className="px-4 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-900 text-white font-bold text-xs cursor-pointer shadow-sm"
          >
            Close
          </button>
        </div>

      </div>
    </div>
  );
};
