import { Plant, StockEntry, UserProfile } from '../types';
import { ALL_MATERIALS, MATERIAL_CONFIGS } from './materialsData';

export const INITIAL_PLANTS: Plant[] = [
  {
    id: 'plant-goa-dhargal',
    name: 'GOA DHARGAL',
    code: 'CEMX-GOA',
    location: 'Dhargal, Pernem, North Goa (NH 66 Corridor)',
    status: 'active',
    capacityM3Hr: 90,
    contactPerson: 'Prasad Sawant (Plant In-Charge)',
    phone: '+91 832 291 4455',
    createdAt: '2024-06-12'
  },
  {
    id: 'plant-manipal',
    name: 'MANIPAL',
    code: 'CEMX-MNP',
    location: 'Shivalli Industrial Area, Manipal, Udupi (NH 66)',
    status: 'active',
    capacityM3Hr: 120,
    contactPerson: 'Dr. Praveen Shenoy (R&D Head)',
    phone: '+91 820 257 0000',
    createdAt: '2023-04-10'
  },
  {
    id: 'plant-moodbidri',
    name: 'MOODBIDRI',
    code: 'CEMX-MDB',
    location: 'Kallabettu Industrial Zone, Moodbidri (NH 275 / NH 169)',
    status: 'active',
    capacityM3Hr: 75,
    contactPerson: 'Suresh Poojary',
    phone: '+91 8258 238 901',
    createdAt: '2024-03-01'
  },
  {
    id: 'plant-mangalore',
    name: 'MANGALORE',
    code: 'CEMX-MNG',
    location: 'Baikampady Industrial Estate, New Mangalore Port (NH 66)',
    status: 'active',
    capacityM3Hr: 120,
    contactPerson: 'Sharath Kumar Rai',
    phone: '+91 824 240 1192',
    createdAt: '2023-08-20'
  },
  {
    id: 'plant-mysore-kadakola',
    name: 'MYSORE KADAKOLA',
    code: 'CEMX-MYK',
    location: 'Kadakola Industrial Area, Nanjangud Corridor, Mysore (NH 150A)',
    status: 'active',
    capacityM3Hr: 90,
    contactPerson: 'Naveen Gowda',
    phone: '+91 821 259 3320',
    createdAt: '2024-09-05'
  },
  {
    id: 'plant-mysore-huthgalli',
    name: 'MYSORE HUTHGALLI',
    code: 'CEMX-MYH',
    location: 'Hootagalli KIADB Industrial Area, Mysore (NH 275 / Hunsur Rd)',
    status: 'active',
    capacityM3Hr: 90,
    contactPerson: 'K. Venkatesh (Plant In-Charge)',
    phone: '+91 821 240 8891',
    createdAt: '2024-01-15'
  }
];

export const INITIAL_USERS: UserProfile[] = [
  {
    id: 'usr-shreesha',
    name: 'Shreesha',
    email: 'shreesha@cemxindia.com',
    role: 'Super Admin',
    password: 'Shreesha123',
    avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80'
  }
];

// Helper to generate realistic starting stock entries for multiple dates
export function generateDefaultStockEntries(todayStr: string = new Date().toISOString().split('T')[0]): StockEntry[] {
  const entries: StockEntry[] = [];

  const baseValues: Record<string, { op: number; inw: number; con: number }> = {
    'Cement OPC 53': { op: 185.5, inw: 60.0, con: 82.3 },
    'GGBS': { op: 94.0, inw: 40.0, con: 36.8 },
    'Fly Ash': { op: 65.2, inw: 30.0, con: 28.4 },
    '10MM': { op: 410.0, inw: 120.0, con: 165.5 },
    '20MM': { op: 580.0, inw: 150.0, con: 210.0 },
    'CSS': { op: 620.0, inw: 180.0, con: 245.0 },
    'Admixture': { op: 2850, inw: 1000, con: 920 },
    'Alcofort Liquid': { op: 1450, inw: 500, con: 380 }
  };

  // Generate data for past 7 days plus today
  const baseDate = new Date(todayStr);
  const dates: string[] = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date(baseDate);
    d.setDate(d.getDate() - i);
    dates.push(d.toISOString().split('T')[0]);
  }

  INITIAL_PLANTS.forEach((plant, pIndex) => {
    // slight variance per plant
    const multiplier = 0.85 + (pIndex * 0.08);

    ALL_MATERIALS.forEach((mat) => {
      const base = baseValues[mat] || { op: 100, inw: 50, con: 40 };
      let currentOp = Math.round(base.op * multiplier * 10) / 10;

      dates.forEach((dateStr, dayIndex) => {
        // Vary inward and consumption slightly per day
        const dayFactor = 0.8 + ((dayIndex * 7 + pIndex * 3) % 5) * 0.1;
        const inw = (dayIndex % 2 === 0 || dayIndex === dates.length - 1) 
          ? Math.round(base.inw * multiplier * dayFactor * 10) / 10 
          : 0;
        const con = Math.round(base.con * multiplier * dayFactor * 10) / 10;
        const closing = Math.round((currentOp + inw - con) * 10) / 10;

        entries.push({
          id: `stock-${plant.id}-${mat.toLowerCase().replace(/\s+/g, '-')}-${dateStr}`,
          plant_id: plant.id,
          date: dateStr,
          material: mat,
          opening: currentOp,
          inward: inw,
          consumption: con,
          closing: closing,
          unit: MATERIAL_CONFIGS[mat].unit,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        });

        // Next day opening equals previous day closing
        currentOp = closing;
      });
    });
  });

  return entries;
}
