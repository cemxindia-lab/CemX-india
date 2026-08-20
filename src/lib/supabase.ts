import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { Plant, StockEntry, UserProfile } from '../types';
import { INITIAL_PLANTS, INITIAL_USERS, generateDefaultStockEntries } from '../data/initialData';

// Check environment variables
const env = (import.meta as any).env || {};
const supabaseUrl = env.VITE_SUPABASE_URL || '';
const supabaseAnonKey = env.VITE_SUPABASE_ANON_KEY || '';

export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey && supabaseUrl.startsWith('http'));

export let supabase: SupabaseClient | null = null;

if (isSupabaseConfigured) {
  try {
    supabase = createClient(supabaseUrl, supabaseAnonKey);
  } catch (err) {
    console.warn('Failed to initialize Supabase client:', err);
    supabase = null;
  }
}

// Local Storage Keys for Persistent Local Cache & Fallback
const STORAGE_KEYS = {
  PLANTS: 'cemx_rmc_plants_v1',
  STOCKS: 'cemx_rmc_stock_entries_v1',
  USERS: 'cemx_rmc_users_v2',
  CURRENT_USER: 'cemx_rmc_current_user_v2',
  LAST_SYNC: 'cemx_rmc_last_sync_v1'
};

// User Storage Helpers
export function getLocalUsers(): UserProfile[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.USERS);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        // Ensure Shreesha is present as Super Admin
        const hasShreesha = parsed.some(u => u.name?.toLowerCase() === 'shreesha' || u.role === 'Super Admin');
        if (hasShreesha) {
          return parsed;
        }
      }
    }
  } catch (e) {
    console.error('Error reading local users:', e);
  }
  localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(INITIAL_USERS));
  return INITIAL_USERS;
}

export function saveLocalUsers(users: UserProfile[]) {
  localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(users));
}

export function getLocalCurrentUser(): UserProfile | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.CURRENT_USER);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && parsed.name) {
        return parsed;
      }
    }
  } catch (e) {
    console.error('Error reading current user:', e);
  }
  // Default to Super Admin Shreesha
  const defaultUser = INITIAL_USERS[0];
  localStorage.setItem(STORAGE_KEYS.CURRENT_USER, JSON.stringify(defaultUser));
  return defaultUser;
}

export function saveLocalCurrentUser(user: UserProfile | null) {
  if (user) {
    localStorage.setItem(STORAGE_KEYS.CURRENT_USER, JSON.stringify(user));
  } else {
    localStorage.removeItem(STORAGE_KEYS.CURRENT_USER);
  }
}

// Auto calculate closing helper
export function computeClosingStock(opening: number, inward: number, consumption: number): number {
  const result = (Number(opening) || 0) + (Number(inward) || 0) - (Number(consumption) || 0);
  return Math.round(result * 100) / 100;
}

// Local storage seeders
export function getLocalPlants(): Plant[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.PLANTS);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed;
      }
    }
  } catch (e) {
    console.error('Error reading local plants:', e);
  }
  // Initialize with default
  localStorage.setItem(STORAGE_KEYS.PLANTS, JSON.stringify(INITIAL_PLANTS));
  return INITIAL_PLANTS;
}

export function saveLocalPlants(plants: Plant[]) {
  localStorage.setItem(STORAGE_KEYS.PLANTS, JSON.stringify(plants));
}

export function getLocalStockEntries(): StockEntry[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.STOCKS);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed;
      }
    }
  } catch (e) {
    console.error('Error reading local stock entries:', e);
  }
  // Generate defaults for today and yesterday
  const today = new Date().toISOString().split('T')[0];
  const d = new Date();
  d.setDate(d.getDate() - 1);
  const yesterday = d.toISOString().split('T')[0];

  const initialEntries = [
    ...generateDefaultStockEntries(today),
    ...generateDefaultStockEntries(yesterday)
  ];
  localStorage.setItem(STORAGE_KEYS.STOCKS, JSON.stringify(initialEntries));
  return initialEntries;
}

export function saveLocalStockEntries(entries: StockEntry[]) {
  localStorage.setItem(STORAGE_KEYS.STOCKS, JSON.stringify(entries));
}

// ----------------- SERVICE API -----------------

export async function fetchAllPlants(): Promise<{ data: Plant[]; isLive: boolean; error?: string }> {
  if (supabase && isSupabaseConfigured) {
    try {
      const { data, error } = await supabase
        .from('plants')
        .select('*')
        .order('name', { ascending: true });

      if (!error && data && data.length > 0) {
        saveLocalPlants(data);
        return { data, isLive: true };
      }
    } catch (err: any) {
      console.warn('Supabase fetch plants failed, falling back to cache:', err.message);
    }
  }
  return { data: getLocalPlants(), isLive: false };
}

export async function createOrUpdatePlant(plant: Plant): Promise<{ success: boolean; data: Plant; error?: string }> {
  // Update local
  const currentPlants = getLocalPlants();
  const index = currentPlants.findIndex(p => p.id === plant.id);
  let updatedPlants: Plant[];
  if (index >= 0) {
    updatedPlants = [...currentPlants];
    updatedPlants[index] = { ...plant };
  } else {
    updatedPlants = [...currentPlants, { ...plant }];
  }
  saveLocalPlants(updatedPlants);

  // Sync with Supabase if online
  if (supabase && isSupabaseConfigured) {
    try {
      const { error } = await supabase.from('plants').upsert({
        id: plant.id,
        name: plant.name,
        code: plant.code,
        location: plant.location,
        status: plant.status,
        capacity_m3_hr: plant.capacityM3Hr,
        created_at: plant.createdAt || new Date().toISOString()
      });
      if (error) throw error;
    } catch (err: any) {
      console.warn('Supabase upsert plant failed:', err.message);
    }
  }

  return { success: true, data: plant };
}

export async function deletePlantFromDb(plantId: string): Promise<{ success: boolean }> {
  const currentPlants = getLocalPlants().filter(p => p.id !== plantId);
  saveLocalPlants(currentPlants);

  if (supabase && isSupabaseConfigured) {
    try {
      await supabase.from('plants').delete().eq('id', plantId);
      await supabase.from('stock_entries').delete().eq('plant_id', plantId);
    } catch (err) {
      console.warn('Supabase delete plant failed:', err);
    }
  }

  return { success: true };
}

export async function fetchStockEntries(
  plantId?: string,
  fromDate?: string,
  toDate?: string
): Promise<{ data: StockEntry[]; isLive: boolean }> {
  if (supabase && isSupabaseConfigured) {
    try {
      let query = supabase.from('stock_entries').select('*');
      if (plantId && plantId !== 'all') {
        query = query.eq('plant_id', plantId);
      }
      if (fromDate) {
        query = query.gte('date', fromDate);
      }
      if (toDate) {
        query = query.lte('date', toDate);
      }
      const { data, error } = await query.order('date', { ascending: false });

      if (!error && data) {
        return { data, isLive: true };
      }
    } catch (err) {
      console.warn('Supabase fetch stock failed, using local storage:', err);
    }
  }

  // Local storage filtering
  let local = getLocalStockEntries();
  if (plantId && plantId !== 'all') {
    local = local.filter(e => e.plant_id === plantId);
  }
  if (fromDate) {
    local = local.filter(e => e.date >= fromDate);
  }
  if (toDate) {
    local = local.filter(e => e.date <= toDate);
  }

  return { data: local, isLive: false };
}

export async function saveOrUpdateStockEntry(entry: StockEntry): Promise<{ success: boolean; data: StockEntry }> {
  // CRITICAL REQUIREMENT: Automatically calculate closing before saving!
  const computedClosing = computeClosingStock(entry.opening, entry.inward, entry.consumption);
  const validatedEntry: StockEntry = {
    ...entry,
    closing: computedClosing,
    updated_at: new Date().toISOString()
  };

  // Local Save
  const entries = getLocalStockEntries();
  const existingIdx = entries.findIndex(
    e => (e.id === validatedEntry.id) || (e.plant_id === validatedEntry.plant_id && e.date === validatedEntry.date && e.material === validatedEntry.material)
  );

  let updatedList: StockEntry[];
  if (existingIdx >= 0) {
    updatedList = [...entries];
    updatedList[existingIdx] = validatedEntry;
  } else {
    updatedList = [validatedEntry, ...entries];
  }
  saveLocalStockEntries(updatedList);

  // Supabase Save
  if (supabase && isSupabaseConfigured) {
    try {
      await supabase.from('stock_entries').upsert({
        id: validatedEntry.id,
        plant_id: validatedEntry.plant_id,
        date: validatedEntry.date,
        material: validatedEntry.material,
        opening: validatedEntry.opening,
        inward: validatedEntry.inward,
        consumption: validatedEntry.consumption,
        closing: validatedEntry.closing,
        unit: validatedEntry.unit
      });
    } catch (err) {
      console.warn('Supabase stock upsert failed:', err);
    }
  }

  return { success: true, data: validatedEntry };
}

export async function batchSaveStockEntries(entries: StockEntry[]): Promise<{ success: boolean }> {
  for (const entry of entries) {
    await saveOrUpdateStockEntry(entry);
  }
  return { success: true };
}

// SQL Schema Generator for Supabase
export const SUPABASE_SQL_SCHEMA = `-- CEMX INDIA - RMC Stock Management System Database Schema
-- Run this in your Supabase SQL Editor:

-- 1. Create Plants Table
CREATE TABLE IF NOT EXISTS plants (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  code TEXT UNIQUE,
  location TEXT,
  status TEXT DEFAULT 'active' CHECK (status IN ('active', 'inactive')),
  capacity_m3_hr NUMERIC DEFAULT 90,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. Create Stock Entries Table with auto-closing trigger check
CREATE TABLE IF NOT EXISTS stock_entries (
  id TEXT PRIMARY KEY,
  plant_id TEXT NOT NULL REFERENCES plants(id) ON DELETE CASCADE,
  date DATE NOT NULL,
  material TEXT NOT NULL,
  opening NUMERIC DEFAULT 0,
  inward NUMERIC DEFAULT 0,
  consumption NUMERIC DEFAULT 0,
  closing NUMERIC GENERATED ALWAYS AS (opening + inward - consumption) STORED,
  unit TEXT DEFAULT 'MT',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(plant_id, date, material)
);

-- 3. Row Level Security Policies (Allow full read/write for operational staff)
ALTER TABLE plants ENABLE ROW LEVEL SECURITY;
ALTER TABLE stock_entries ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow public read-write for demo CEMX plants"
  ON plants FOR ALL USING (true) WITH CHECK (true);

CREATE POLICY "Allow public read-write for demo CEMX stock"
  ON stock_entries FOR ALL USING (true) WITH CHECK (true);

-- 4. Initial Seed Data for CEMX Plants
INSERT INTO plants (id, name, code, location, status) VALUES
  ('plant-mysore', 'Mysore', 'CEMX-MYS', 'Hootagalli KIADB, Mysore', 'active'),
  ('plant-manipal', 'Manipal', 'CEMX-MNP', 'Shivalli Industrial Area, Manipal', 'active'),
  ('plant-mangalore', 'Mangalore', 'CEMX-MNG', 'Baikampady Industrial Estate, Mangalore', 'active'),
  ('plant-moodbidri', 'Moodbidri', 'CEMX-MDB', 'Kallabettu Industrial Zone, Moodbidri', 'active'),
  ('plant-5', 'Plant 5', 'CEMX-PL05', 'Dhargal Corridor (MOPA Highway), Goa', 'active'),
  ('plant-6', 'Plant 6', 'CEMX-PL06', 'Kadakola Industrial Area, Mysore South', 'active')
ON CONFLICT (id) DO NOTHING;
`;
