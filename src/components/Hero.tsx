import React from 'react';
import { 
  Building2, 
  MapPin, 
  Layers, 
  Calculator, 
  ShieldCheck, 
  Truck, 
  Activity, 
  CheckCircle2, 
  Sparkles, 
  ArrowRight, 
  Phone,
  Flame,
  Award
} from 'lucide-react';
import { PlantInfo } from '../types';

interface HeroProps {
  onExplorePlants: () => void;
  onOpenDashboard: () => void;
  onOpenCalculator: () => void;
  onOpenBooking: () => void;
  plants: PlantInfo[];
  onSelectPlant: (plant: PlantInfo) => void;
}

export const Hero: React.FC<HeroProps> = ({
  onExplorePlants,
  onOpenDashboard,
  onOpenCalculator,
  onOpenBooking,
  plants,
  onSelectPlant
}) => {
  return (
    <div className="relative bg-slate-950 text-white overflow-hidden border-b border-slate-800">
      {/* Background Subtle Gradient & Glow */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute -top-40 -left-40 w-96 h-96 bg-orange-600/15 rounded-full blur-3xl" />
        <div className="absolute top-1/2 -right-40 w-96 h-96 bg-amber-600/10 rounded-full blur-3xl" />
        <div className="absolute bottom-0 left-1/3 w-80 h-80 bg-blue-600/10 rounded-full blur-3xl" />
      </div>

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-16 lg:pt-16 lg:pb-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          
          {/* Left Column: Hero Copy & Actions */}
          <div className="lg:col-span-7 space-y-6">
            
            {/* Live Operational Badge */}
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-slate-900 border border-orange-500/30 text-xs font-semibold text-orange-400 shadow-inner">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-ping" />
              <span>A United Readymix Concrete Venture</span>
              <span className="text-slate-600">•</span>
              <span className="text-white font-bold">6 Batching Plants Online</span>
            </div>

            {/* Primary Headline */}
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black tracking-tight leading-[1.08] text-white">
              Engineered Ready-Mix <br className="hidden sm:inline" />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-orange-400 via-amber-400 to-orange-500">
                Precision Concrete
              </span> <br />
              Across Goa & Karnataka
            </h1>

            {/* Sub-copy */}
            <p className="text-base sm:text-lg text-slate-300 max-w-2xl leading-relaxed">
              CemXindia powers infrastructure, high-rises, marine projects, and commercial hubs with 6 strategic automated batching plants, 105+ GPS-synced transit mixers, and NABL-certified custom mix designs.
            </p>

            {/* 6 Quick Plant Link Chips */}
            <div className="pt-1">
              <div className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2.5 flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-orange-400" /> Strategic Batching Locations:
              </div>
              <div className="flex flex-wrap gap-2">
                {plants.map((plant) => (
                  <button
                    key={plant.id}
                    onClick={() => {
                      onSelectPlant(plant);
                      onExplorePlants();
                    }}
                    className="px-3 py-1.5 rounded-xl bg-slate-900/90 hover:bg-slate-800 border border-slate-700/80 text-xs font-semibold text-slate-200 hover:text-white flex items-center gap-1.5 transition-all hover:scale-105"
                  >
                    <span className="w-2 h-2 rounded-full" style={{ backgroundColor: plant.color }} />
                    <span>{plant.shortName}</span>
                    <span className="text-[10px] text-slate-400 font-mono">({plant.capacityM3PerHour} m³/h)</span>
                  </button>
                ))}
              </div>
            </div>

            {/* CTAs */}
            <div className="flex flex-wrap items-center gap-3.5 pt-2">
              <button
                id="hero-dashboard-cta"
                onClick={onOpenDashboard}
                className="px-6 py-3.5 rounded-xl text-sm font-black bg-gradient-to-r from-orange-600 to-amber-600 hover:from-orange-500 hover:to-amber-500 text-white shadow-xl shadow-orange-600/30 flex items-center gap-2 transition-all hover:scale-[1.02]"
              >
                <Activity className="w-4 h-4 text-emerald-300 animate-pulse" />
                <span>Launch 6-Plant Dashboard</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                id="hero-calculator-cta"
                onClick={onOpenCalculator}
                className="px-5 py-3.5 rounded-xl text-sm font-bold bg-slate-900 hover:bg-slate-800 text-slate-200 border border-slate-700 flex items-center gap-2 transition-all hover:border-orange-500/50"
              >
                <Calculator className="w-4 h-4 text-orange-400" />
                <span>Calculate Pour Volume</span>
              </button>

              <button
                id="hero-booking-cta"
                onClick={onOpenBooking}
                className="px-5 py-3.5 rounded-xl text-sm font-bold bg-slate-900/80 hover:bg-slate-800 text-orange-400 border border-orange-500/40 flex items-center gap-2 transition-all"
              >
                <Truck className="w-4 h-4" />
                <span>Book Dispatch</span>
              </button>
            </div>

            {/* Trust Badges */}
            <div className="grid grid-cols-3 gap-4 pt-4 border-t border-slate-800/80 text-xs text-slate-400">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>NABL & ISO 9001:2015 Accredited</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>IS 456 / IS 4926 Strict Quality</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>Under 60-Min Pour Window</span>
              </div>
            </div>

          </div>

          {/* Right Column: Hero Visual Graphic Banner */}
          <div className="lg:col-span-5 relative">
            <div className="relative rounded-3xl overflow-hidden border border-slate-800 shadow-2xl bg-slate-900 group">
              
              {/* Plant Image */}
              <img
                src="/src/assets/images/cemx_batching_hero_1787209175135.jpg"
                alt="CemX Automated Ready Mix Concrete Batching Plant"
                referrerPolicy="no-referrer"
                className="w-full h-80 sm:h-96 object-cover group-hover:scale-105 transition-transform duration-700"
              />
              
              {/* Overlay Gradient */}
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/40 to-transparent pointer-events-none" />

              {/* Floating Live Telemetry Badge */}
              <div className="absolute top-4 left-4 bg-slate-900/90 border border-slate-700/80 rounded-2xl p-3 backdrop-blur-md shadow-xl flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-orange-500/20 border border-orange-500/40 flex items-center justify-center text-orange-400 font-bold">
                  <Activity className="w-5 h-5 animate-pulse" />
                </div>
                <div>
                  <div className="text-[10px] uppercase font-bold text-slate-400">Total Network Output</div>
                  <div className="text-lg font-black text-white font-mono">4,860+ m³ Poured Today</div>
                </div>
              </div>

              {/* Floating Bottom Card: 6 Strategic Plants Callout */}
              <div className="absolute bottom-4 inset-x-4 bg-slate-900/95 border border-slate-700/80 rounded-2xl p-4 backdrop-blur-md shadow-2xl space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" />
                    <span className="text-xs font-bold text-white uppercase tracking-wider">6 Strategic Hubs</span>
                  </div>
                  <button 
                    onClick={onExplorePlants}
                    className="text-xs text-orange-400 hover:text-orange-300 font-bold flex items-center gap-1"
                  >
                    View Map <ArrowRight className="w-3 h-3" />
                  </button>
                </div>

                <div className="grid grid-cols-3 gap-2 text-center text-xs pt-1">
                  <div className="bg-slate-950/80 p-2 rounded-xl border border-slate-800">
                    <span className="text-[10px] text-slate-400 block">Goa</span>
                    <span className="font-bold text-white text-xs">Dhargal</span>
                  </div>
                  <div className="bg-slate-950/80 p-2 rounded-xl border border-slate-800">
                    <span className="text-[10px] text-slate-400 block">Coastal KA</span>
                    <span className="font-bold text-white text-xs">Manipal / MNG</span>
                  </div>
                  <div className="bg-slate-950/80 p-2 rounded-xl border border-slate-800">
                    <span className="text-[10px] text-slate-400 block">Mysore</span>
                    <span className="font-bold text-white text-xs">2 Hubs</span>
                  </div>
                </div>
              </div>

            </div>
          </div>

        </div>
      </div>
    </div>
  );
};
