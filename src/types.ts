export type MaterialName = 
  | 'Admixture'
  | 'Cement OPC 53'
  | 'GGBS'
  | '10MM'
  | '20MM'
  | 'CSS'
  | 'Fly Ash'
  | 'Alcofort Liquid';

export interface MaterialConfig {
  name: MaterialName;
  category: 'Cementitious' | 'Aggregates' | 'Admixtures';
  unit: 'MT' | 'Ltr';
  defaultMinThreshold: number;
  color: string;
  iconName: string;
}

export interface Plant {
  id: string;
  name: string;
  code: string;
  location: string;
  status: 'active' | 'inactive';
  capacityM3Hr?: number;
  contactPerson?: string;
  phone?: string;
  createdAt?: string;
}

export interface StockEntry {
  id: string;
  plant_id: string;
  date: string; // YYYY-MM-DD
  material: MaterialName | string;
  opening: number;
  inward: number;
  consumption: number;
  closing: number; // calculated: opening + inward - consumption
  unit?: 'MT' | 'Ltr' | string;
  created_at?: string;
  updated_at?: string;
}

export interface StockTotals {
  opening: number;
  inward: number;
  consumption: number;
  closing: number;
}

export type UserRole = 
  | 'Super Admin' 
  | 'Admin'
  | 'Plant Manager' 
  | 'Store In-Charge'
  | 'Quality & Stock Controller' 
  | 'Dispatcher'
  | 'Viewer'
  | 'Auditor';

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  password?: string;
  plantId?: string;
  avatarUrl?: string;
}

export interface ReportConfig {
  type: 'daily' | 'monthly' | 'plant-wise' | 'material-audit';
  plantId: string; // 'all' or specific plant id
  fromDate: string;
  toDate: string;
  material?: string; // 'all' or specific material
}

export interface KPICardData {
  title: string;
  value: string | number;
  unit?: string;
  subtext?: string;
  trend?: {
    value: string;
    isPositive: boolean;
  };
  icon: string;
  color: string;
}

// Backward Compatibility Types for Website components
export interface PlantInfo {
  id: string;
  name: string;
  shortName: string;
  region: 'Goa' | 'Karnataka';
  city: string;
  address: string;
  highway: string;
  coordinates: { lat: number; lng: number };
  mapPosition: { xPercent: number; yPercent: number };
  color: string;
  capacityM3PerHour: number;
  dailyCapacityM3: number;
  todayOutputM3: number;
  activeOrders: number;
  uptimePercent: number;
  totalTransitMixers: number;
  activeMixersOnRoad: number;
  standbyMixers: number;
  concretePumps: {
    boomPumps: number;
    stationaryPumps: number;
  };
  silos: {
    material: string;
    capacityTons: number;
    currentTons: number;
    percentage: number;
  }[];
  aggregatesStock: {
    material: string;
    stockTons: number;
    maxTons: number;
  }[];
  iotSensors: {
    batchTempC: number;
    moisturePercent: number;
    averageSlumpMm: number;
    powerConsumptionKw: number;
  };
  manager: {
    name: string;
    phone: string;
    email: string;
  };
  establishedYear: number;
  certifications: string[];
  keySupplyZones: string[];
}

export interface ConcreteProduct {
  id: string;
  name: string;
  brandName?: string;
  grade: string;
  category: 'Standard RMC' | 'High Performance' | 'Specialty' | 'Green Concrete' | 'Pavements';
  characteristicStrengthMpa: number;
  targetSlumpMm: string;
  primaryApplications: string[];
  features: string[];
  popularFor: string;
  isSpecialty?: boolean;
  waterCementRatio: number;
  curingPeriodDays: number;
}

export interface DispatchOrder {
  id: string;
  plantId: string;
  plantName: string;
  clientName: string;
  projectSite: string;
  concreteGrade: string;
  quantityM3: number;
  dispatchedM3: number;
  transitMixerId: string;
  driverName: string;
  dispatchTime: string;
  eta: string;
  status: 'Batching' | 'In Transit' | 'Pouring' | 'Completed' | 'Scheduled';
  slumpMm: number;
  batchTempC: number;
}

export interface QualityTestLog {
  id: string;
  sampleDate: string;
  plantId: string;
  plantName: string;
  grade: string;
  batchNo: string;
  slumpMm: number;
  strength7DayMpa: number;
  strength28DayMpa: number;
  targetStrengthMpa: number;
  densityKgM3: number;
  status: 'Passed' | 'Pending 28D' | 'Exceeds Spec';
  testedBy: string;
}

export interface FleetVehicle {
  id: string;
  vehicleNo: string;
  type: 'Transit Mixer (6m³)' | 'Transit Mixer (7m³)' | 'Transit Mixer (8m³)' | 'Boom Pump (36m)' | 'Boom Pump (42m)';
  plantId: string;
  currentLocation: string;
  driver: string;
  status: 'Loading' | 'On Route' | 'Unloading' | 'Returning' | 'Available' | 'Maintenance';
  speedKmH: number;
  fuelLevelPercent: number;
  drumRotationRpm: number;
  drumDirection: 'Mixing' | 'Discharging' | 'Idle';
}

