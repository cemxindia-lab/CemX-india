import React, { useState, useMemo } from 'react';
import { 
  Building2, 
  MapPin, 
  Truck, 
  Activity, 
  TrendingUp, 
  CheckCircle2, 
  Layers, 
  Save, 
  Download, 
  RefreshCw, 
  RotateCcw, 
  SlidersHorizontal, 
  ChevronRight, 
  AlertTriangle, 
  ArrowUpRight, 
  ArrowDownRight,
  ShieldCheck,
  Compass,
  Navigation,
  Gauge,
  Thermometer,
  Droplets,
  Calendar,
  FileSpreadsheet
} from 'lucide-react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  Tooltip, 
  ResponsiveContainer, 
  CartesianGrid, 
  Legend 
} from 'recharts';
import { Plant, StockEntry, PlantInfo, MaterialName } from '../types';
import { ALL_MATERIALS, MATERIAL_CONFIGS } from '../data/materialsData';
import { PLANTS_DATA } from '../data/plantsData';
import { exportToExcel, exportToCSV } from '../lib/exportUtils';

interface SixPlantsDashboardProps {
  plants: Plant[];
  stockEntries: StockEntry[];
  selectedPlantId: string;
  onSelectPlantId: (plantId: string) => void;
  onSaveStockBatch: (entries: StockEntry[]) => Promise<void>;
  isSaving: boolean;
  onRefreshData: () => void;
  onResetToDefaults: () => void;
  isLoading: boolean;
}

export const SixPlantsDashboard: React.FC<SixPlantsDashboardProps> = ({
  plants,
  stockEntries,
  selectedPlantId,
  onSelectPlantId,
  onSaveStockBatch,
  isSaving,
  onRefreshData,
  onResetToDefaults,
  isLoading
}) => {
  // Selected date for ledger
  const todayStr = useMemo(() => new Date().toISOString().split('T')[0], []);
  const [selectedDate, setSelectedDate] = useState<string>(todayStr);

  // Region filter for map
  const [activeRegionFilter, setActiveRegionFilter] = useState<'all' | 'Goa' | 'Karnataka'>('all');
  const [mapMode, setMapMode] = useState<'3d-satellite' | 'tactical-route'>('3d-satellite');
  const [hoveredPlantId, setHoveredPlantId] = useState<string | null>(null);

  // Local draft stock state for immediate inline editing
  const [localDrafts, setLocalDrafts] = useState<Record<string, { op: number; inw: number; con: number }>>({});
  const [saveSuccessMsg, setSaveSuccessMsg] = useState<string | null>(null);

  // Find active rich plant telemetry info
  const activePlantTelemetry = useMemo(() => {
    return PLANTS_DATA.find(p => p.id === selectedPlantId) || PLANTS_DATA[0];
  }, [selectedPlantId]);

  const activePlantSimple = useMemo(() => {
    return plants.find(p => p.id === selectedPlantId) || plants[0];
  }, [plants, selectedPlantId]);

  // Filter plants for map
  const filteredMapPlants = useMemo(() => {
    return PLANTS_DATA.filter(p => {
      if (activeRegionFilter === 'all') return true;
      return p.region === activeRegionFilter;
    });
  }, [activeRegionFilter]);

  // Get current stock entries for the selected plant & date
  const currentPlantStock = useMemo(() => {
    const entries = stockEntries.filter(
      e => e.plant_id === selectedPlantId && e.date === selectedDate
    );

    return ALL_MATERIALS.map((mat) => {
      const existing = entries.find(e => e.material === mat);
      const draft = localDrafts[mat];

      const op = draft !== undefined ? draft.op : (existing?.opening ?? 100);
      const inw = draft !== undefined ? draft.inw : (existing?.inward ?? 40);
      const con = draft !== undefined ? draft.con : (existing?.consumption ?? 30);
      const closing = Math.round((op + inw - con) * 10) / 10;

      return {
        material: mat,
        unit: MATERIAL_CONFIGS[mat].unit,
        category: MATERIAL_CONFIGS[mat].category,
        color: MATERIAL_CONFIGS[mat].color,
        opening: op,
        inward: inw,
        consumption: con,
        closing: closing,
        minThreshold: MATERIAL_CONFIGS[mat].defaultMinThreshold,
        isLow: closing < MATERIAL_CONFIGS[mat].defaultMinThreshold,
        entryId: existing?.id || `stock-${selectedPlantId}-${mat.toLowerCase().replace(/\s+/g, '-')}-${selectedDate}`
      };
    });
  }, [stockEntries, selectedPlantId, selectedDate, localDrafts]);

  // Calculate Ledger Totals
  const ledgerTotals = useMemo(() => {
    const solids = currentPlantStock.filter(i => i.unit === 'MT');
    const liquids = currentPlantStock.filter(i => i.unit === 'Ltr');

    return {
      solids: {
        op: Math.round(solids.reduce((acc, i) => acc + i.opening, 0) * 10) / 10,
        inw: Math.round(solids.reduce((acc, i) => acc + i.inward, 0) * 10) / 10,
        con: Math.round(solids.reduce((acc, i) => acc + i.consumption, 0) * 10) / 10,
        clo: Math.round(solids.reduce((acc, i) => acc + i.closing, 0) * 10) / 10,
      },
      liquids: {
        op: Math.round(liquids.reduce((acc, i) => acc + i.opening, 0)),
        inw: Math.round(liquids.reduce((acc, i) => acc + i.inward, 0)),
        con: Math.round(liquids.reduce((acc, i) => acc + i.consumption, 0)),
        clo: Math.round(liquids.reduce((acc, i) => acc + i.closing, 0)),
      }
    };
  }, [currentPlantStock]);

  // Network Consolidated KPIs
  const networkKPIs = useMemo(() => {
    const totalDailyOutput = PLANTS_DATA.reduce((acc, p) => acc + p.todayOutputM3, 0);
    const totalCapacityHr = PLANTS_DATA.reduce((acc, p) => acc + p.capacityM3PerHour, 0);
    const totalMixers = PLANTS_DATA.reduce((acc, p) => acc + p.totalTransitMixers, 0);
    const activeMixers = PLANTS_DATA.reduce((acc, p) => acc + p.activeMixersOnRoad, 0);

    return {
      totalDailyOutput,
      totalCapacityHr,
      totalMixers,
      activeMixers,
      plantCount: PLANTS_DATA.length
    };
  }, []);

  // Handle Input Changes for Ledger
  const handleInputChange = (material: MaterialName, field: 'op' | 'inw' | 'con', val: number) => {
    setLocalDrafts(prev => {
      const current = currentPlantStock.find(i => i.material === material);
      const existingDraft = prev[material] || {
        op: current?.opening ?? 0,
        inw: current?.inward ?? 0,
        con: current?.consumption ?? 0,
      };

      return {
        ...prev,
        [material]: {
          ...existingDraft,
          [field]: Math.max(0, val)
        }
      };
    });
  };

  // Save changes to DB / LocalStorage
  const handleSaveAllChanges = async () => {
    const entriesToSave: StockEntry[] = currentPlantStock.map(item => ({
      id: item.entryId,
      plant_id: selectedPlantId,
      date: selectedDate,
      material: item.material,
      opening: item.opening,
      inward: item.inward,
      consumption: item.consumption,
      closing: item.closing,
      unit: item.unit,
      updated_at: new Date().toISOString()
    }));

    await onSaveStockBatch(entriesToSave);
    setLocalDrafts({});
    setSaveSuccessMsg('Stock ledger saved successfully!');
    setTimeout(() => setSaveSuccessMsg(null), 3000);
  };

  // Quick Excel Export
  const handleExportExcel = () => {
    const entriesToExport: StockEntry[] = currentPlantStock.map(item => ({
      id: item.entryId,
      plant_id: selectedPlantId,
      date: selectedDate,
      material: item.material,
      opening: item.opening,
      inward: item.inward,
      consumption: item.consumption,
      closing: item.closing,
      unit: item.unit
    }));

    exportToExcel(
      entriesToExport, 
      plants, 
      `CemXindia_${activePlantSimple?.code || 'PLANT'}_Stock_${selectedDate}`
    );
  };

  // Quick CSV Export
  const handleExportCsv = () => {
    const entriesToExport: StockEntry[] = currentPlantStock.map(item => ({
      id: item.entryId,
      plant_id: selectedPlantId,
      date: selectedDate,
      material: item.material,
      opening: item.opening,
      inward: item.inward,
      consumption: item.consumption,
      closing: item.closing,
      unit: item.unit
    }));

    exportToCSV(
      entriesToExport, 
      plants, 
      `CemXindia_${activePlantSimple?.code || 'PLANT'}_Stock_${selectedDate}`
    );
  };

  // Chart Data for Material Inward vs Consumption
  const chartData = useMemo(() => {
    return currentPlantStock.filter(i => i.unit === 'MT').map(item => ({
      name: item.material,
      Inward: item.inward,
      Consumption: item.consumption,
      Closing: item.closing
    }));
  }, [currentPlantStock]);

  return (
    <div className="space-y-6 pb-12">
      
      {/* 1. Top Command & Live Network Status Banner */}
      <div className="bg-[#181818] border border-white/10 rounded-2xl p-4 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4 shadow-xl">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-[#0F6A3D] text-white border border-[#0F6A3D]/40 flex items-center gap-1.5 shadow-sm">
              <ShieldCheck className="w-3.5 h-3.5" /> 6 Operational Plants
            </span>
            <span className="text-xs text-white/50 font-mono">
              Goa & Karnataka Supply Network
            </span>
          </div>
          <h2 className="text-xl sm:text-2xl font-black text-white tracking-tight mt-1">
            CemXindia Ready-Mix Concrete Operations & Stock Dashboard
          </h2>
          <p className="text-xs sm:text-sm text-white/60">
            Interactive multi-plant command center, regional coastline logistics map, and real-time material mass balance.
          </p>
        </div>

        {/* Action Controls */}
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            onClick={onRefreshData}
            disabled={isLoading}
            className="px-3.5 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-white/90 text-xs font-bold border border-white/10 flex items-center gap-1.5 transition-all"
            title="Refresh network telemetry"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
            Refresh
          </button>

          <button
            onClick={handleExportExcel}
            className="px-3.5 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-white/90 text-xs font-bold border border-white/10 flex items-center gap-1.5 transition-all"
            title="Export Excel (.xlsx)"
          >
            <FileSpreadsheet className="w-3.5 h-3.5 text-[#0F6A3D]" />
            Excel Export
          </button>

          <button
            onClick={handleSaveAllChanges}
            disabled={isSaving}
            className="px-4 py-2 rounded-xl bg-[#0F6A3D] hover:bg-[#0F6A3D]/80 text-white text-xs font-bold flex items-center gap-1.5 shadow-lg shadow-[#0F6A3D]/25 transition-all"
          >
            <Save className={`w-3.5 h-3.5 ${isSaving ? 'animate-spin' : ''}`} />
            {isSaving ? 'Saving...' : 'Save Stock Ledger'}
          </button>
        </div>
      </div>

      {/* Save Success Alert */}
      {saveSuccessMsg && (
        <div className="p-3 bg-[#0F6A3D]/20 border border-[#0F6A3D]/50 rounded-xl text-white text-xs font-bold flex items-center gap-2 animate-in fade-in duration-200">
          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          {saveSuccessMsg}
        </div>
      )}

      {/* 2. Primary Showcase: Interactive 3D Regional Map (The Given Image) */}
      <div className="bg-[#181818] rounded-2xl border border-white/10 shadow-2xl overflow-hidden" id="cemx-6-plants-map-section">
        
        {/* Map Header Controls */}
        <div className="p-4 sm:p-5 bg-[#141414] border-b border-white/10 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-xl bg-[#0F6A3D]/30 border border-[#0F6A3D]/50 flex items-center justify-center text-white">
              <Compass className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm sm:text-base font-black text-white">
                CemXindia 6-Plant Coastline & Inland Logistics Matrix
              </h3>
              <p className="text-[11px] text-white/50 font-mono">
                Click any plant marker on the map or select from the cards below to load its stock ledger
              </p>
            </div>
          </div>

          {/* Region Tabs & Map Modes */}
          <div className="flex flex-wrap items-center gap-2">
            {/* Region Filter */}
            <div className="bg-[#111111] p-1 rounded-xl border border-white/10 flex items-center text-xs">
              <button
                onClick={() => setActiveRegionFilter('all')}
                className={`px-3 py-1.5 rounded-lg font-bold transition-all ${
                  activeRegionFilter === 'all'
                    ? 'bg-[#0F6A3D] text-white shadow'
                    : 'text-white/60 hover:text-white'
                }`}
              >
                All 6 Hubs
              </button>
              <button
                onClick={() => setActiveRegionFilter('Goa')}
                className={`px-3 py-1.5 rounded-lg font-bold transition-all ${
                  activeRegionFilter === 'Goa'
                    ? 'bg-[#0F6A3D] text-white shadow'
                    : 'text-white/60 hover:text-white'
                }`}
              >
                Goa Hub (1)
              </button>
              <button
                onClick={() => setActiveRegionFilter('Karnataka')}
                className={`px-3 py-1.5 rounded-lg font-bold transition-all ${
                  activeRegionFilter === 'Karnataka'
                    ? 'bg-[#0F6A3D] text-white shadow'
                    : 'text-white/60 hover:text-white'
                }`}
              >
                Karnataka (5)
              </button>
            </div>

            {/* Mode Switch */}
            <div className="bg-[#111111] p-1 rounded-xl border border-white/10 flex items-center text-xs">
              <button
                onClick={() => setMapMode('3d-satellite')}
                className={`px-3 py-1.5 rounded-lg font-bold flex items-center gap-1.5 transition-all ${
                  mapMode === '3d-satellite'
                    ? 'bg-white/10 text-white border border-white/20'
                    : 'text-white/60 hover:text-white'
                }`}
              >
                <Compass className="w-3.5 h-3.5 text-[#0F6A3D]" /> 3D Map
              </button>
              <button
                onClick={() => setMapMode('tactical-route')}
                className={`px-3 py-1.5 rounded-lg font-bold flex items-center gap-1.5 transition-all ${
                  mapMode === 'tactical-route'
                    ? 'bg-white/10 text-white border border-white/20'
                    : 'text-white/60 hover:text-white'
                }`}
              >
                <Navigation className="w-3.5 h-3.5 text-orange-400" /> Corridors
              </button>
            </div>
          </div>
        </div>

        {/* 3D Map Visual Canvas */}
        <div className="relative w-full aspect-[16/9] min-h-[420px] max-h-[640px] bg-[#111111] select-none overflow-hidden group/map">
          
          {/* Background Image: The Given 3D Map */}
          <div className="absolute inset-0 z-0">
            <img
              src="/src/assets/images/cemx_plants_map_1787209159057.jpg"
              alt="CemXindia 6 Plants Regional Map"
              referrerPolicy="no-referrer"
              className={`w-full h-full object-cover transition-all duration-700 ${
                mapMode === 'tactical-route' ? 'opacity-40 saturate-50 brightness-75' : 'opacity-95'
              }`}
            />
            {/* Dark vignette gradient overlay for crisp contrast */}
            <div className="absolute inset-0 bg-gradient-to-t from-[#111111] via-transparent to-[#111111]/50 pointer-events-none" />
            <div className="absolute inset-0 bg-gradient-to-r from-[#111111]/30 via-transparent to-[#111111]/30 pointer-events-none" />
          </div>

          {/* SVG Tactical Route Matrix */}
          <svg 
            className="absolute inset-0 w-full h-full pointer-events-none z-10"
            viewBox="0 0 1000 562.5"
            preserveAspectRatio="none"
          >
            <defs>
              <linearGradient id="routeGrad1" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#F97316" stopOpacity="0.8" />
                <stop offset="50%" stopColor="#EF4444" stopOpacity="0.9" />
                <stop offset="100%" stopColor="#EAB308" stopOpacity="0.8" />
              </linearGradient>
              <filter id="mapGlow" x="-20%" y="-20%" width="140%" height="140%">
                <feGaussianBlur stdDeviation="3" result="blur" />
                <feComposite in="SourceGraphic" in2="blur" operator="over" />
              </filter>
            </defs>

            {/* NH-66 Coastal Spine (Goa -> Manipal -> Mangalore) */}
            <path
              d="M 215 85 Q 290 140 395 195 T 435 305"
              fill="none"
              stroke="url(#routeGrad1)"
              strokeWidth="3.5"
              strokeDasharray="6 4"
              filter="url(#mapGlow)"
              className="opacity-80 animate-pulse"
            />

            {/* NH-275 / NH-169 (Manipal -> Moodbidri -> Mangalore) */}
            <path
              d="M 395 195 Q 510 220 625 255 T 435 305"
              fill="none"
              stroke="#EAB308"
              strokeWidth="2.5"
              strokeDasharray="4 4"
              className="opacity-75"
            />

            {/* NH-150A Mysore Expressway Corridor */}
            <path
              d="M 435 305 Q 630 330 825 345 T 880 420"
              fill="none"
              stroke="#EA580C"
              strokeWidth="3"
              strokeDasharray="5 3"
              filter="url(#mapGlow)"
              className="opacity-80"
            />

            {/* Mysore Kadakola to Huthgalli connector */}
            <path
              d="M 825 345 Q 855 385 880 420"
              fill="none"
              stroke="#F97316"
              strokeWidth="3"
              className="opacity-90"
            />

            {/* Live Transit Mixer Vehicle Pulses */}
            <circle r="4.5" fill="#FFFFFF" filter="url(#mapGlow)">
              <animateMotion
                path="M 215 85 Q 290 140 395 195 T 435 305"
                dur="6s"
                repeatCount="indefinite"
              />
            </circle>
            <circle r="4.5" fill="#0F6A3D" filter="url(#mapGlow)">
              <animateMotion
                path="M 395 195 Q 510 220 625 255 T 435 305"
                dur="5s"
                repeatCount="indefinite"
              />
            </circle>
            <circle r="4.5" fill="#F97316" filter="url(#mapGlow)">
              <animateMotion
                path="M 435 305 Q 630 330 825 345 T 880 420"
                dur="7s"
                repeatCount="indefinite"
              />
            </circle>
          </svg>

          {/* Interactive Plant Pins */}
          {filteredMapPlants.map((plant) => {
            const isSelected = selectedPlantId === plant.id;
            const isHovered = hoveredPlantId === plant.id;

            return (
              <div
                key={plant.id}
                style={{
                  left: `${plant.mapPosition.xPercent}%`,
                  top: `${plant.mapPosition.yPercent}%`,
                  transform: 'translate(-50%, -50%)',
                }}
                className="absolute z-30 cursor-pointer transition-all duration-300"
                onMouseEnter={() => setHoveredPlantId(plant.id)}
                onMouseLeave={() => setHoveredPlantId(null)}
                onClick={() => onSelectPlantId(plant.id)}
                id={`map-pin-${plant.id}`}
              >
                {/* Ping Radar Ring */}
                <div 
                  className="absolute -inset-4 rounded-full opacity-60 animate-ping pointer-events-none"
                  style={{ backgroundColor: plant.color }}
                />

                {/* Main Pin Card */}
                <div
                  className={`relative flex items-center gap-2 p-1.5 sm:p-2 rounded-2xl border backdrop-blur-md transition-all shadow-2xl ${
                    isSelected || isHovered
                      ? 'scale-110 ring-4 ring-[#0F6A3D]/40 z-40 bg-[#111111]/95 border-white'
                      : 'bg-[#111111]/85 border-white/20 hover:border-white hover:scale-105'
                  }`}
                >
                  <div
                    className="w-7 h-7 sm:w-8 sm:h-8 rounded-xl flex items-center justify-center text-white font-black text-xs shadow-md"
                    style={{ backgroundColor: plant.color }}
                  >
                    <MapPin className="w-4 h-4 text-white fill-white/30" />
                  </div>

                  <div className="pr-2 flex flex-col">
                    <div className="flex items-center gap-1.5">
                      <span className="text-[11px] sm:text-xs font-black text-white whitespace-nowrap tracking-tight">
                        {plant.shortName}
                      </span>
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                    </div>
                    <div className="flex items-center gap-2 text-[10px] text-white/70 font-mono">
                      <span>{plant.city.split(',')[0]}</span>
                      <span className="text-orange-400 font-bold">{plant.capacityM3PerHour} m³/h</span>
                    </div>
                  </div>
                </div>

                {/* Hover Quick Card */}
                {(isHovered || isSelected) && (
                  <div className="absolute top-full mt-2 left-1/2 -translate-x-1/2 w-60 bg-[#181818]/95 border border-white/20 rounded-xl p-3 shadow-2xl backdrop-blur-md z-50 pointer-events-auto animate-in fade-in zoom-in-95 duration-150">
                    <div className="flex items-center justify-between border-b border-white/10 pb-2 mb-2">
                      <div className="flex items-center gap-1.5">
                        <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: plant.color }} />
                        <span className="text-xs font-bold text-white">{plant.shortName}</span>
                      </div>
                      <span className="text-[10px] font-mono text-emerald-400 bg-emerald-950 px-1.5 py-0.5 rounded border border-emerald-800">
                        {plant.uptimePercent}% Live
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-1.5 text-[10px] mb-2">
                      <div className="bg-[#111111] p-1.5 rounded border border-white/10">
                        <span className="text-white/50 block">Today Output</span>
                        <span className="font-bold text-orange-400 font-mono">{plant.todayOutputM3} m³</span>
                      </div>
                      <div className="bg-[#111111] p-1.5 rounded border border-white/10">
                        <span className="text-white/50 block">Mixer Fleet</span>
                        <span className="font-bold text-white font-mono">{plant.activeMixersOnRoad} / {plant.totalTransitMixers}</span>
                      </div>
                    </div>

                    <div className="text-[10px] text-white/50 truncate mb-1">
                      📍 {plant.highway}
                    </div>
                  </div>
                )}
              </div>
            );
          })}

          {/* Plant Legend Panel Bottom-Left */}
          <div className="absolute bottom-3 left-3 z-30 bg-[#141414]/90 border border-white/10 rounded-xl p-3 backdrop-blur-md shadow-2xl max-w-xs hidden sm:block">
            <div className="text-[10px] font-black uppercase tracking-widest text-[#0F6A3D] mb-1.5 flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-[#0F6A3D] animate-pulse" />
              CemXindia 6 Locations
            </div>
            <div className="space-y-1 text-[11px]">
              {PLANTS_DATA.map((p) => (
                <div 
                  key={p.id}
                  onClick={() => onSelectPlantId(p.id)}
                  className={`flex items-center justify-between cursor-pointer px-2 py-1 rounded transition-all ${
                    selectedPlantId === p.id 
                      ? 'bg-[#0F6A3D]/20 text-white font-bold border border-[#0F6A3D]/40' 
                      : 'text-white/70 hover:bg-white/5'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: p.color }} />
                    <span className="text-xs">{p.shortName}</span>
                  </div>
                  <span className="text-[10px] text-white/50 font-mono">{p.city.split(',')[0]}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Bottom Right Badge */}
          <div className="absolute bottom-3 right-3 z-30 bg-[#141414]/90 border border-white/10 rounded-xl p-2.5 backdrop-blur-md flex items-center gap-3 text-xs text-white/80">
            <div className="text-center">
              <div className="font-mono text-[9px] text-white/50">COASTAL & INLAND</div>
              <div className="font-bold text-white text-[11px]">Goa ↔ Karnataka</div>
            </div>
            <div className="h-5 w-px bg-white/10" />
            <div className="flex items-center gap-1 text-[11px] font-bold text-emerald-400">
              <CheckCircle2 className="w-3.5 h-3.5" /> 6 Hubs 100% Online
            </div>
          </div>

        </div>

      </div>

      {/* 3. The 6 Plants Selector Grid */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <Building2 className="w-4 h-4 text-[#0F6A3D]" />
            <h3 className="text-sm font-black uppercase tracking-wider text-white">
              6 Batching Plants Command Selector
            </h3>
          </div>
          <span className="text-xs text-white/50 font-mono">
            Selected: <strong className="text-white">{activePlantTelemetry.name}</strong>
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-3">
          {PLANTS_DATA.map((plant) => {
            const isSelected = selectedPlantId === plant.id;
            return (
              <button
                key={plant.id}
                onClick={() => onSelectPlantId(plant.id)}
                className={`p-3.5 rounded-2xl border text-left transition-all duration-200 flex flex-col justify-between relative group ${
                  isSelected
                    ? 'bg-[#0F6A3D]/15 border-[#0F6A3D] shadow-lg shadow-[#0F6A3D]/20 ring-2 ring-[#0F6A3D]/30'
                    : 'bg-[#181818] border-white/10 hover:border-white/20 hover:bg-white/[0.03]'
                }`}
                id={`plant-btn-${plant.id}`}
              >
                {/* Active Indicator Strip */}
                {isSelected && (
                  <div className="absolute top-0 left-4 right-4 h-1 bg-[#0F6A3D] rounded-b-full shadow-sm" />
                )}

                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <span 
                      className="w-2.5 h-2.5 rounded-full" 
                      style={{ backgroundColor: plant.color }} 
                    />
                    <span className="text-[10px] font-mono text-emerald-400 bg-emerald-950 px-1.5 py-0.5 rounded border border-emerald-800">
                      {plant.uptimePercent}%
                    </span>
                  </div>

                  <h4 className="text-xs font-black text-white tracking-tight leading-snug">
                    {plant.shortName}
                  </h4>
                  <p className="text-[10px] text-white/50 truncate mt-0.5">
                    {plant.city.split(',')[0]}
                  </p>
                </div>

                <div className="mt-3 pt-2.5 border-t border-white/10 grid grid-cols-2 gap-1.5 text-[10px]">
                  <div>
                    <span className="text-white/40 block">Capacity</span>
                    <span className="font-bold text-white font-mono">{plant.capacityM3PerHour} m³/h</span>
                  </div>
                  <div>
                    <span className="text-white/40 block">Output</span>
                    <span className="font-bold text-orange-400 font-mono">{plant.todayOutputM3} m³</span>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* 4. Plant Live Telemetry Gauges & Telemetry Bar */}
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-3">
        
        {/* Hourly Capacity */}
        <div className="bg-[#181818] p-3.5 rounded-2xl border border-white/10">
          <div className="flex items-center justify-between text-white/50 text-[10px] font-bold uppercase mb-1">
            <span>Batch Capacity</span>
            <Gauge className="w-3.5 h-3.5 text-[#0F6A3D]" />
          </div>
          <div className="text-xl font-black text-white font-mono">
            {activePlantTelemetry.capacityM3PerHour} <span className="text-xs font-normal text-white/50">m³/hr</span>
          </div>
          <div className="text-[10px] text-emerald-400 mt-1 font-mono">
            Daily Cap: {activePlantTelemetry.dailyCapacityM3} m³
          </div>
        </div>

        {/* Today Output */}
        <div className="bg-[#181818] p-3.5 rounded-2xl border border-white/10">
          <div className="flex items-center justify-between text-white/50 text-[10px] font-bold uppercase mb-1">
            <span>Today Output</span>
            <Activity className="w-3.5 h-3.5 text-orange-400" />
          </div>
          <div className="text-xl font-black text-orange-400 font-mono">
            {activePlantTelemetry.todayOutputM3} <span className="text-xs font-normal text-white/50">m³</span>
          </div>
          <div className="text-[10px] text-white/60 mt-1 font-mono">
            {activePlantTelemetry.activeOrders} Active Orders
          </div>
        </div>

        {/* Active Transit Mixers */}
        <div className="bg-[#181818] p-3.5 rounded-2xl border border-white/10">
          <div className="flex items-center justify-between text-white/50 text-[10px] font-bold uppercase mb-1">
            <span>Mixer Fleet</span>
            <Truck className="w-3.5 h-3.5 text-white" />
          </div>
          <div className="text-xl font-black text-white font-mono">
            {activePlantTelemetry.activeMixersOnRoad} <span className="text-xs font-normal text-white/50">/ {activePlantTelemetry.totalTransitMixers}</span>
          </div>
          <div className="text-[10px] text-white/60 mt-1 font-mono">
            {activePlantTelemetry.standbyMixers} in Standby
          </div>
        </div>

        {/* Batch Temperature */}
        <div className="bg-[#181818] p-3.5 rounded-2xl border border-white/10">
          <div className="flex items-center justify-between text-white/50 text-[10px] font-bold uppercase mb-1">
            <span>SCADA Temp</span>
            <Thermometer className="w-3.5 h-3.5 text-amber-400" />
          </div>
          <div className="text-xl font-black text-white font-mono">
            {activePlantTelemetry.iotSensors.batchTempC}°C
          </div>
          <div className="text-[10px] text-emerald-400 mt-1 font-mono">
            Optimal Range (25-30°C)
          </div>
        </div>

        {/* Moisture Sensor */}
        <div className="bg-[#181818] p-3.5 rounded-2xl border border-white/10">
          <div className="flex items-center justify-between text-white/50 text-[10px] font-bold uppercase mb-1">
            <span>Agg. Moisture</span>
            <Droplets className="w-3.5 h-3.5 text-sky-400" />
          </div>
          <div className="text-xl font-black text-white font-mono">
            {activePlantTelemetry.iotSensors.moisturePercent}%
          </div>
          <div className="text-[10px] text-white/60 mt-1 font-mono">
            Auto-Compensated
          </div>
        </div>

        {/* Plant Contact */}
        <div className="bg-[#181818] p-3.5 rounded-2xl border border-white/10">
          <div className="flex items-center justify-between text-white/50 text-[10px] font-bold uppercase mb-1">
            <span>Plant In-Charge</span>
            <Building2 className="w-3.5 h-3.5 text-[#0F6A3D]" />
          </div>
          <div className="text-xs font-bold text-white truncate">
            {activePlantTelemetry.manager.name}
          </div>
          <div className="text-[10px] text-white/60 mt-1 truncate font-mono">
            {activePlantTelemetry.manager.phone}
          </div>
        </div>

      </div>

      {/* 5. Live Raw Material Stock Ledger & Mass Balance */}
      <div className="bg-[#181818] border border-white/10 rounded-2xl p-4 sm:p-6 shadow-xl space-y-4">
        
        {/* Ledger Header & Controls */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-white/10 pb-4">
          <div>
            <div className="flex items-center gap-2">
              <Layers className="w-4 h-4 text-[#0F6A3D]" />
              <h3 className="text-base font-black text-white">
                Live Material Stock Ledger – {activePlantTelemetry.shortName}
              </h3>
            </div>
            <p className="text-xs text-white/50 mt-0.5">
              Opening + Inward - Consumption = Closing Stock (Real-time auto-calculation)
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {/* Date Picker */}
            <div className="flex items-center gap-1.5 bg-[#111111] px-3 py-1.5 rounded-xl border border-white/10 text-xs">
              <Calendar className="w-3.5 h-3.5 text-[#0F6A3D]" />
              <input
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="bg-transparent text-white font-mono text-xs focus:outline-none cursor-pointer"
              />
            </div>

            <button
              onClick={handleExportCsv}
              className="px-3 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 text-white/80 text-xs font-bold border border-white/10 flex items-center gap-1 transition-all"
            >
              <Download className="w-3.5 h-3.5" /> CSV
            </button>
          </div>
        </div>

        {/* Ledger Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-white/10 text-white/50 text-[11px] font-bold uppercase tracking-wider">
                <th className="py-3 px-3">Material Name</th>
                <th className="py-3 px-3">Unit</th>
                <th className="py-3 px-3">Opening Stock</th>
                <th className="py-3 px-3">Inward (Today)</th>
                <th className="py-3 px-3">Consumption</th>
                <th className="py-3 px-3 text-right">Closing Stock</th>
                <th className="py-3 px-3 text-center">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {currentPlantStock.map((item) => (
                <tr key={item.material} className="hover:bg-white/[0.02] transition-colors group">
                  
                  {/* Material Name & Color Badge */}
                  <td className="py-3 px-3 font-semibold text-white flex items-center gap-2">
                    <span 
                      className="w-2.5 h-2.5 rounded-full flex-shrink-0" 
                      style={{ backgroundColor: item.color }} 
                    />
                    <span>{item.material}</span>
                    <span className="text-[9px] text-white/40 font-normal">({item.category})</span>
                  </td>

                  {/* Unit */}
                  <td className="py-3 px-3 font-mono text-white/60">
                    <span className="px-2 py-0.5 rounded bg-white/5 border border-white/10 text-[10px]">
                      {item.unit}
                    </span>
                  </td>

                  {/* Opening Input */}
                  <td className="py-3 px-3">
                    <input
                      type="number"
                      step={item.unit === 'Ltr' ? '1' : '0.1'}
                      min="0"
                      value={item.opening}
                      onChange={(e) => handleInputChange(item.material as MaterialName, 'op', parseFloat(e.target.value) || 0)}
                      className="w-24 px-2.5 py-1 rounded-lg bg-[#111111] border border-white/10 text-white font-mono text-xs focus:border-[#0F6A3D] focus:ring-1 focus:ring-[#0F6A3D] focus:outline-none transition-all"
                    />
                  </td>

                  {/* Inward Input */}
                  <td className="py-3 px-3">
                    <input
                      type="number"
                      step={item.unit === 'Ltr' ? '1' : '0.1'}
                      min="0"
                      value={item.inward}
                      onChange={(e) => handleInputChange(item.material as MaterialName, 'inw', parseFloat(e.target.value) || 0)}
                      className="w-24 px-2.5 py-1 rounded-lg bg-[#111111] border border-white/10 text-emerald-400 font-mono text-xs focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 focus:outline-none transition-all"
                    />
                  </td>

                  {/* Consumption Input */}
                  <td className="py-3 px-3">
                    <input
                      type="number"
                      step={item.unit === 'Ltr' ? '1' : '0.1'}
                      min="0"
                      value={item.consumption}
                      onChange={(e) => handleInputChange(item.material as MaterialName, 'con', parseFloat(e.target.value) || 0)}
                      className="w-24 px-2.5 py-1 rounded-lg bg-[#111111] border border-white/10 text-orange-400 font-mono text-xs focus:border-orange-500 focus:ring-1 focus:ring-orange-500 focus:outline-none transition-all"
                    />
                  </td>

                  {/* Calculated Closing Stock */}
                  <td className="py-3 px-3 text-right">
                    <span className={`font-mono font-black text-sm ${item.isLow ? 'text-rose-400' : 'text-white'}`}>
                      {item.closing.toLocaleString()} <span className="text-[10px] font-normal text-white/50">{item.unit}</span>
                    </span>
                  </td>

                  {/* Threshold Safety Status */}
                  <td className="py-3 px-3 text-center">
                    {item.isLow ? (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-500/20 text-rose-400 border border-rose-500/30">
                        <AlertTriangle className="w-3 h-3" /> Low Stock
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#0F6A3D]/20 text-emerald-400 border border-[#0F6A3D]/40">
                        <CheckCircle2 className="w-3 h-3" /> Adequate
                      </span>
                    )}
                  </td>

                </tr>
              ))}
            </tbody>

            {/* Total Summary Rows */}
            <tfoot>
              {/* Solid Materials Total (MT) */}
              <tr className="border-t-2 border-white/20 font-bold bg-white/[0.02]">
                <td className="py-3 px-3 text-white">Total Solids (MT)</td>
                <td className="py-3 px-3 font-mono text-white/60">MT</td>
                <td className="py-3 px-3 font-mono text-white">{ledgerTotals.solids.op}</td>
                <td className="py-3 px-3 font-mono text-emerald-400">+{ledgerTotals.solids.inw}</td>
                <td className="py-3 px-3 font-mono text-orange-400">-{ledgerTotals.solids.con}</td>
                <td className="py-3 px-3 font-mono text-right text-white font-black text-sm">
                  {ledgerTotals.solids.clo} MT
                </td>
                <td className="py-3 px-3 text-center text-white/50 text-[10px]">Balanced</td>
              </tr>

              {/* Liquid Admixtures Total (Ltr) */}
              <tr className="border-t border-white/10 font-bold bg-white/[0.01]">
                <td className="py-2.5 px-3 text-white/80">Total Liquids (Ltr)</td>
                <td className="py-2.5 px-3 font-mono text-white/60">Ltr</td>
                <td className="py-2.5 px-3 font-mono text-white">{ledgerTotals.liquids.op.toLocaleString()}</td>
                <td className="py-2.5 px-3 font-mono text-emerald-400">+{ledgerTotals.liquids.inw.toLocaleString()}</td>
                <td className="py-2.5 px-3 font-mono text-orange-400">-{ledgerTotals.liquids.con.toLocaleString()}</td>
                <td className="py-2.5 px-3 font-mono text-right text-white font-black text-sm">
                  {ledgerTotals.liquids.clo.toLocaleString()} Ltr
                </td>
                <td className="py-2.5 px-3 text-center text-white/50 text-[10px]">Balanced</td>
              </tr>
            </tfoot>
          </table>
        </div>

      </div>

      {/* 6. Material Consumption & Mass Balance Analytics Chart */}
      <div className="bg-[#181818] border border-white/10 rounded-2xl p-4 sm:p-6 shadow-xl">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-[#0F6A3D]" />
            <h3 className="text-sm font-black uppercase tracking-wider text-white">
              Raw Material Mass Flow & Closing Balance (MT)
            </h3>
          </div>
          <span className="text-xs text-white/50 font-mono">
            {activePlantTelemetry.shortName} • {selectedDate}
          </span>
        </div>

        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#333333" />
              <XAxis dataKey="name" stroke="#888888" fontSize={11} />
              <YAxis stroke="#888888" fontSize={11} />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: '#181818', 
                  border: '1px solid rgba(255,255,255,0.2)', 
                  borderRadius: '12px',
                  color: '#ffffff',
                  fontSize: '12px'
                }} 
              />
              <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '10px' }} />
              <Bar dataKey="Inward" fill="#10B981" radius={[4, 4, 0, 0]} name="Inward (MT)" />
              <Bar dataKey="Consumption" fill="#F97316" radius={[4, 4, 0, 0]} name="Consumption (MT)" />
              <Bar dataKey="Closing" fill="#0F6A3D" radius={[4, 4, 0, 0]} name="Closing Stock (MT)" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

    </div>
  );
};
