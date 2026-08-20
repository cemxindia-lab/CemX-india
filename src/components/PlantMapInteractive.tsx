import React, { useState } from 'react';
import { 
  MapPin, 
  Layers, 
  Truck, 
  Activity, 
  ArrowRight, 
  ExternalLink, 
  ShieldCheck, 
  Compass, 
  Sparkles, 
  Clock, 
  Info,
  Maximize2,
  Navigation,
  CheckCircle2,
  Flame
} from 'lucide-react';
import { PlantInfo } from '../types';

interface PlantMapInteractiveProps {
  plants: PlantInfo[];
  selectedPlant: PlantInfo | null;
  onSelectPlant: (plant: PlantInfo) => void;
  onOpenDashboardForPlant?: (plant: PlantInfo) => void;
  onOpenBookingForPlant?: (plant: PlantInfo) => void;
  showFullDetails?: boolean;
}

export const PlantMapInteractive: React.FC<PlantMapInteractiveProps> = ({
  plants,
  selectedPlant,
  onSelectPlant,
  onOpenDashboardForPlant,
  onOpenBookingForPlant,
  showFullDetails = true,
}) => {
  const [hoveredPlant, setHoveredPlant] = useState<PlantInfo | null>(null);
  const [mapMode, setMapMode] = useState<'3d-satellite' | 'tactical-route'>('3d-satellite');
  const [activeRegionFilter, setActiveRegionFilter] = useState<'all' | 'Goa' | 'Karnataka'>('all');

  const filteredPlants = plants.filter(p => 
    activeRegionFilter === 'all' ? true : p.region === activeRegionFilter
  );

  const activePlantToDisplay = hoveredPlant || selectedPlant || plants[0];

  return (
    <div className="w-full bg-slate-950 rounded-2xl border border-slate-800/80 shadow-2xl overflow-hidden text-white" id="cemx-6-plants-map-container">
      {/* Top Map Header & Controls */}
      <div className="p-4 sm:p-6 bg-slate-900/90 border-b border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-orange-500/20 text-orange-400 border border-orange-500/30 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5" /> 6 Strategic Hubs
            </span>
            <span className="text-xs text-slate-400 font-mono">
              NH 66 • NH 275 • NH 150A Heavy Corridors
            </span>
          </div>
          <h3 className="text-xl sm:text-2xl font-black text-white tracking-tight mt-1">
            CemXindia Plant Network & Supply Corridor
          </h3>
          <p className="text-xs sm:text-sm text-slate-400">
            Automated twin-shaft batching plants strategically covering coastal & inland Karnataka and Goa.
          </p>
        </div>

        {/* Region Filter & View Toggle */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Region Tabs */}
          <div className="bg-slate-950 p-1 rounded-xl border border-slate-800 flex items-center text-xs">
            <button
              onClick={() => setActiveRegionFilter('all')}
              className={`px-3 py-1.5 rounded-lg font-semibold transition-all ${
                activeRegionFilter === 'all'
                  ? 'bg-orange-500 text-white shadow'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              All 6 Plants
            </button>
            <button
              onClick={() => setActiveRegionFilter('Goa')}
              className={`px-3 py-1.5 rounded-lg font-semibold transition-all ${
                activeRegionFilter === 'Goa'
                  ? 'bg-orange-500 text-white shadow'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Goa (1)
            </button>
            <button
              onClick={() => setActiveRegionFilter('Karnataka')}
              className={`px-3 py-1.5 rounded-lg font-semibold transition-all ${
                activeRegionFilter === 'Karnataka'
                  ? 'bg-orange-500 text-white shadow'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Karnataka (5)
            </button>
          </div>

          {/* Mode Switcher */}
          <div className="bg-slate-950 p-1 rounded-xl border border-slate-800 flex items-center text-xs">
            <button
              onClick={() => setMapMode('3d-satellite')}
              className={`px-3 py-1.5 rounded-lg font-semibold flex items-center gap-1.5 transition-all ${
                mapMode === '3d-satellite'
                  ? 'bg-slate-800 text-orange-400 shadow border border-orange-500/30'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Compass className="w-3.5 h-3.5" /> 3D Coastline Map
            </button>
            <button
              onClick={() => setMapMode('tactical-route')}
              className={`px-3 py-1.5 rounded-lg font-semibold flex items-center gap-1.5 transition-all ${
                mapMode === 'tactical-route'
                  ? 'bg-slate-800 text-orange-400 shadow border border-orange-500/30'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Navigation className="w-3.5 h-3.5" /> GIS Route Matrix
            </button>
          </div>
        </div>
      </div>

      {/* Main Map Visual Canvas Container */}
      <div className="relative w-full aspect-[16/9] min-h-[420px] max-h-[640px] bg-slate-950 select-none overflow-hidden group/map">
        
        {/* Background 3D Coastline Render */}
        <div className="absolute inset-0 z-0">
          <img
            src="/src/assets/images/cemx_plants_map_1787209159057.jpg"
            alt="CemXindia 6 Plants Coastline Map"
            referrerPolicy="no-referrer"
            className={`w-full h-full object-cover transition-all duration-700 ${
              mapMode === 'tactical-route' ? 'opacity-35 saturate-50 brightness-75' : 'opacity-90'
            }`}
          />
          {/* Subtle dark vignette overlay */}
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-transparent to-slate-950/60 pointer-events-none" />
          <div className="absolute inset-0 bg-gradient-to-r from-slate-950/40 via-transparent to-slate-950/40 pointer-events-none" />
        </div>

        {/* Tactical SVG Route Overlay with live animated pulse lines along NH-66 & NH-275 */}
        <svg 
          className="absolute inset-0 w-full h-full pointer-events-none z-10"
          viewBox="0 0 1000 562.5"
          preserveAspectRatio="none"
        >
          <defs>
            {/* Pulsing Gradient */}
            <linearGradient id="routeGradient" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#F97316" stopOpacity="0.8" />
              <stop offset="50%" stopColor="#EF4444" stopOpacity="0.9" />
              <stop offset="100%" stopColor="#EAB308" stopOpacity="0.8" />
            </linearGradient>

            <filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="3" result="blur" />
              <feComposite in="SourceGraphic" in2="blur" operator="over" />
            </filter>
          </defs>

          {/* Highway Route 1: NH 66 Coastal Spine (Goa Dhargal -> Manipal -> Mangalore) */}
          <path
            d="M 215 85 Q 290 140 395 195 T 435 305"
            fill="none"
            stroke="url(#routeGradient)"
            strokeWidth="3.5"
            strokeDasharray="6 4"
            filter="url(#glow)"
            className="animate-pulse opacity-85"
          />

          {/* Highway Route 2: Inland connector (Manipal -> Moodbidri -> Mangalore) */}
          <path
            d="M 395 195 Q 510 220 625 255 T 435 305"
            fill="none"
            stroke="#EAB308"
            strokeWidth="2.5"
            strokeDasharray="4 4"
            className="opacity-75"
          />

          {/* Highway Route 3: Mysore Corridor (Mangalore / Ghats -> Mysore Kadakola & Huthgalli) */}
          <path
            d="M 435 305 Q 630 330 825 345 T 880 420"
            fill="none"
            stroke="#EA580C"
            strokeWidth="3"
            strokeDasharray="5 3"
            filter="url(#glow)"
            className="opacity-80"
          />

          {/* Connecting line between Mysore Kadakola and Huthgalli */}
          <path
            d="M 825 345 Q 855 385 880 420"
            fill="none"
            stroke="#F97316"
            strokeWidth="3"
            className="opacity-90"
          />

          {/* Animated moving vehicle pulses along routes */}
          <circle r="4.5" fill="#FFFFFF" filter="url(#glow)">
            <animateMotion
              path="M 215 85 Q 290 140 395 195 T 435 305"
              dur="6s"
              repeatCount="indefinite"
            />
          </circle>
          <circle r="4.5" fill="#38BDF8" filter="url(#glow)">
            <animateMotion
              path="M 395 195 Q 510 220 625 255 T 435 305"
              dur="5s"
              repeatCount="indefinite"
            />
          </circle>
          <circle r="4.5" fill="#F97316" filter="url(#glow)">
            <animateMotion
              path="M 435 305 Q 630 330 825 345 T 880 420"
              dur="7s"
              repeatCount="indefinite"
            />
          </circle>
        </svg>

        {/* Interactive Plant Pins overlay */}
        {filteredPlants.map((plant) => {
          const isSelected = selectedPlant?.id === plant.id;
          const isHovered = hoveredPlant?.id === plant.id;

          return (
            <div
              key={plant.id}
              style={{
                left: `${plant.mapPosition.xPercent}%`,
                top: `${plant.mapPosition.yPercent}%`,
                transform: 'translate(-50%, -50%)',
              }}
              className="absolute z-30 cursor-pointer transition-all duration-300"
              onMouseEnter={() => setHoveredPlant(plant)}
              onMouseLeave={() => setHoveredPlant(null)}
              onClick={() => onSelectPlant(plant)}
              id={`map-pin-${plant.id}`}
            >
              {/* Radar Ring Pulse */}
              <div 
                className="absolute -inset-4 rounded-full opacity-60 animate-ping pointer-events-none"
                style={{ backgroundColor: plant.color }}
              />

              {/* Pin Outer Halo */}
              <div
                className={`relative flex items-center gap-2 p-1.5 sm:p-2 rounded-2xl border backdrop-blur-md transition-all shadow-2xl ${
                  isSelected || isHovered
                    ? 'scale-115 ring-4 ring-white/30 z-40 bg-slate-900/95 border-white'
                    : 'bg-slate-900/85 border-slate-700 hover:border-orange-400 hover:scale-105'
                }`}
              >
                {/* Pin Icon Dot */}
                <div
                  className="w-7 h-7 sm:w-8 sm:h-8 rounded-xl flex items-center justify-center text-white font-black text-xs shadow-md"
                  style={{ backgroundColor: plant.color }}
                >
                  <MapPin className="w-4 h-4 text-white fill-white/30" />
                </div>

                {/* Plant Label Pill */}
                <div className="pr-2 flex flex-col">
                  <div className="flex items-center gap-1.5">
                    <span className="text-[11px] sm:text-xs font-black text-white whitespace-nowrap tracking-tight">
                      {plant.shortName}
                    </span>
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  </div>
                  <div className="flex items-center gap-2 text-[10px] text-slate-300 font-mono">
                    <span>{plant.city.split(',')[0]}</span>
                    <span className="text-orange-400 font-bold">{plant.capacityM3PerHour} m³/h</span>
                  </div>
                </div>
              </div>

              {/* Hover Tooltip Card on pin */}
              {(isHovered || isSelected) && (
                <div className="absolute top-full mt-2 left-1/2 -translate-x-1/2 w-64 bg-slate-900/95 border border-slate-700 rounded-xl p-3 shadow-2xl backdrop-blur-md z-50 pointer-events-auto animate-in fade-in zoom-in-95 duration-150">
                  <div className="flex items-center justify-between border-b border-slate-800 pb-2 mb-2">
                    <div className="flex items-center gap-1.5">
                      <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: plant.color }} />
                      <span className="text-xs font-bold text-white">{plant.name}</span>
                    </div>
                    <span className="text-[10px] font-mono text-emerald-400 bg-emerald-950 px-1.5 py-0.5 rounded border border-emerald-800">
                      {plant.uptimePercent}% Uptime
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-[11px] mb-2.5">
                    <div className="bg-slate-950/80 p-1.5 rounded border border-slate-800">
                      <span className="text-slate-400 block text-[9px] uppercase">Today's Pours</span>
                      <span className="font-bold text-orange-400 font-mono">{plant.todayOutputM3} m³</span>
                    </div>
                    <div className="bg-slate-950/80 p-1.5 rounded border border-slate-800">
                      <span className="text-slate-400 block text-[9px] uppercase">Active Fleet</span>
                      <span className="font-bold text-white font-mono">{plant.activeMixersOnRoad} / {plant.totalTransitMixers} Mixers</span>
                    </div>
                  </div>

                  <div className="text-[10px] text-slate-400 mb-2 truncate">
                    📍 {plant.highway}
                  </div>

                  <div className="flex items-center gap-1.5 pt-1">
                    {onOpenDashboardForPlant && (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onOpenDashboardForPlant(plant);
                        }}
                        className="flex-1 py-1 px-2 rounded-lg bg-orange-600 hover:bg-orange-500 text-white text-[10px] font-bold text-center transition-colors flex items-center justify-center gap-1"
                      >
                        <Activity className="w-3 h-3" /> Dashboard
                      </button>
                    )}
                    {onOpenBookingForPlant && (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onOpenBookingForPlant(plant);
                        }}
                        className="py-1 px-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-[10px] font-semibold transition-colors flex items-center justify-center gap-1"
                      >
                        <Truck className="w-3 h-3" /> Book
                      </button>
                    )}
                  </div>
                </div>
              )}
            </div>
          );
        })}

        {/* Legend Panel Bottom Left (replicating brand card from image) */}
        <div className="absolute bottom-3 left-3 z-30 bg-slate-900/90 border border-slate-800/90 rounded-xl p-3 sm:p-4 backdrop-blur-md shadow-2xl max-w-xs hidden sm:block">
          <div className="text-[10px] font-black uppercase tracking-widest text-orange-400 mb-2 flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-orange-500 animate-pulse" />
            CemXindia Plant Network
          </div>
          <div className="space-y-1.5 text-[11px]">
            {plants.map((p) => (
              <div 
                key={p.id}
                onClick={() => onSelectPlant(p)}
                className={`flex items-center justify-between cursor-pointer px-2 py-1 rounded transition-all ${
                  selectedPlant?.id === p.id ? 'bg-orange-500/20 text-white font-bold' : 'text-slate-300 hover:bg-slate-800'
                }`}
              >
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: p.color }} />
                  <span className="text-white text-xs">{p.shortName}</span>
                </div>
                <span className="text-[10px] text-slate-400 font-mono">{p.city.split(',')[0]}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Compass & Scale Graphic Bottom Right */}
        <div className="absolute bottom-3 right-3 z-30 bg-slate-900/80 border border-slate-800 rounded-xl p-2.5 backdrop-blur-md flex items-center gap-3 text-xs text-slate-300">
          <div className="text-center">
            <div className="font-mono text-[10px] text-slate-400">COASTAL TO INLAND</div>
            <div className="font-bold text-white text-xs">Goa ↔ Karnataka</div>
          </div>
          <div className="h-6 w-px bg-slate-700" />
          <div className="flex items-center gap-1 text-[11px] font-semibold text-emerald-400">
            <CheckCircle2 className="w-3.5 h-3.5" /> 100% Operational
          </div>
        </div>
      </div>

      {/* Selected Plant Quick Stats Strip */}
      {showFullDetails && activePlantToDisplay && (
        <div className="p-4 sm:p-6 bg-slate-900 border-t border-slate-800 grid grid-cols-1 md:grid-cols-4 gap-4 items-center">
          <div className="md:col-span-1 border-b md:border-b-0 md:border-r border-slate-800 pb-3 md:pb-0 md:pr-4">
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-full" style={{ backgroundColor: activePlantToDisplay.color }} />
              <span className="text-xs uppercase font-bold text-orange-400 tracking-wider">Selected Location</span>
            </div>
            <h4 className="text-lg font-black text-white mt-0.5">{activePlantToDisplay.name}</h4>
            <p className="text-xs text-slate-400 mt-0.5">{activePlantToDisplay.address}</p>
          </div>

          <div className="md:col-span-2 grid grid-cols-3 gap-3">
            <div className="bg-slate-950 p-2.5 rounded-xl border border-slate-800">
              <span className="text-[10px] font-semibold text-slate-400 block uppercase">Batching Capacity</span>
              <span className="text-lg font-black text-white font-mono">{activePlantToDisplay.capacityM3PerHour} <span className="text-xs font-normal text-slate-400">m³/hr</span></span>
              <span className="text-[10px] text-emerald-400 block">Daily: {activePlantToDisplay.dailyCapacityM3} m³</span>
            </div>

            <div className="bg-slate-950 p-2.5 rounded-xl border border-slate-800">
              <span className="text-[10px] font-semibold text-slate-400 block uppercase">Mixer Fleet</span>
              <span className="text-lg font-black text-orange-400 font-mono">{activePlantToDisplay.activeMixersOnRoad} <span className="text-xs font-normal text-slate-400">/ {activePlantToDisplay.totalTransitMixers}</span></span>
              <span className="text-[10px] text-slate-400 block">{activePlantToDisplay.standbyMixers} in Standby</span>
            </div>

            <div className="bg-slate-950 p-2.5 rounded-xl border border-slate-800">
              <span className="text-[10px] font-semibold text-slate-400 block uppercase">Pumping Assets</span>
              <span className="text-lg font-black text-white font-mono">{activePlantToDisplay.concretePumps.boomPumps} <span className="text-xs font-normal text-slate-400">Booms</span></span>
              <span className="text-[10px] text-slate-400 block">{activePlantToDisplay.concretePumps.stationaryPumps} Line Pumps</span>
            </div>
          </div>

          <div className="md:col-span-1 flex flex-col gap-2">
            {onOpenDashboardForPlant && (
              <button
                id="btn-view-plant-telemetry"
                onClick={() => onOpenDashboardForPlant(activePlantToDisplay)}
                className="w-full py-2 px-3 rounded-xl bg-orange-600 hover:bg-orange-500 text-white font-bold text-xs flex items-center justify-center gap-1.5 transition-all shadow-md shadow-orange-600/30"
              >
                <Activity className="w-3.5 h-3.5" /> Launch Plant Telemetry
              </button>
            )}
            {onOpenBookingForPlant && (
              <button
                id="btn-book-from-plant"
                onClick={() => onOpenBookingForPlant(activePlantToDisplay)}
                className="w-full py-2 px-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold text-xs flex items-center justify-center gap-1.5 transition-all border border-slate-700"
              >
                <Truck className="w-3.5 h-3.5 text-orange-400" /> Book Concrete from {activePlantToDisplay.shortName}
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
