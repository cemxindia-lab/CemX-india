import React from 'react';
import { 
  Building2, 
  X, 
  MapPin, 
  Phone, 
  Mail, 
  Truck, 
  Layers, 
  ShieldCheck, 
  Activity, 
  CheckCircle2, 
  ExternalLink,
  Compass,
  Zap,
  Thermometer,
  Droplets
} from 'lucide-react';
import { PlantInfo } from '../types';

interface PlantDetailModalProps {
  plant: PlantInfo | null;
  onClose: () => void;
  onOpenDashboard: (plant: PlantInfo) => void;
  onBookFromPlant: (plant: PlantInfo) => void;
}

export const PlantDetailModal: React.FC<PlantDetailModalProps> = ({
  plant,
  onClose,
  onOpenDashboard,
  onBookFromPlant
}) => {
  if (!plant) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md animate-in fade-in duration-150">
      <div className="bg-slate-900 border border-slate-700/80 rounded-3xl max-w-2xl w-full p-6 sm:p-8 shadow-2xl space-y-6 text-white max-h-[90vh] overflow-y-auto">
        
        {/* Header */}
        <div className="flex items-start justify-between border-b border-slate-800 pb-4">
          <div className="flex items-center gap-3">
            <div 
              className="w-12 h-12 rounded-2xl flex items-center justify-center text-white font-black text-base shadow-lg"
              style={{ backgroundColor: plant.color }}
            >
              <Building2 className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs uppercase font-bold text-orange-400 font-mono">
                  {plant.region} Region • Est. {plant.establishedYear}
                </span>
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              </div>
              <h3 className="text-xl sm:text-2xl font-black text-white">{plant.name}</h3>
              <p className="text-xs text-slate-400 flex items-center gap-1 mt-0.5">
                <MapPin className="w-3.5 h-3.5 text-orange-400" /> {plant.address}
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* 4 Quick Stat Badges */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
          <div className="bg-slate-950 p-3 rounded-2xl border border-slate-800">
            <span className="text-[10px] text-slate-400 uppercase block font-semibold">Hourly Capacity</span>
            <span className="text-xl font-black text-white font-mono">{plant.capacityM3PerHour}</span>
            <span className="text-[10px] text-slate-400 block">m³/hour</span>
          </div>

          <div className="bg-slate-950 p-3 rounded-2xl border border-slate-800">
            <span className="text-[10px] text-slate-400 uppercase block font-semibold">Today Poured</span>
            <span className="text-xl font-black text-orange-400 font-mono">{plant.todayOutputM3}</span>
            <span className="text-[10px] text-slate-400 block">m³ output</span>
          </div>

          <div className="bg-slate-950 p-3 rounded-2xl border border-slate-800">
            <span className="text-[10px] text-slate-400 uppercase block font-semibold">Mixer Fleet</span>
            <span className="text-xl font-black text-blue-400 font-mono">{plant.totalTransitMixers}</span>
            <span className="text-[10px] text-slate-400 block">{plant.activeMixersOnRoad} Active</span>
          </div>

          <div className="bg-slate-950 p-3 rounded-2xl border border-slate-800">
            <span className="text-[10px] text-slate-400 uppercase block font-semibold">Boom Pumps</span>
            <span className="text-xl font-black text-emerald-400 font-mono">{plant.concretePumps.boomPumps}</span>
            <span className="text-[10px] text-slate-400 block">36-46m Units</span>
          </div>
        </div>

        {/* Silos & Storage Status */}
        <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800 space-y-3">
          <h4 className="text-xs font-bold uppercase text-orange-400 flex items-center gap-1.5">
            <Layers className="w-3.5 h-3.5" /> Cement Silos & Storage
          </h4>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {plant.silos.map((silo, idx) => (
              <div key={idx} className="bg-slate-900 p-2.5 rounded-xl border border-slate-800">
                <div className="flex justify-between text-xs font-semibold mb-1">
                  <span className="text-white text-[11px] truncate">{silo.material}</span>
                  <span className="text-orange-400 font-mono text-[11px]">{silo.percentage}%</span>
                </div>
                <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden">
                  <div className="bg-orange-500 h-full rounded-full" style={{ width: `${silo.percentage}%` }} />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Key Supply Corridors */}
        <div>
          <h4 className="text-xs font-bold uppercase text-slate-300 mb-2 flex items-center gap-1.5">
            <Compass className="w-3.5 h-3.5 text-emerald-400" /> Key Express Supply Zones:
          </h4>
          <div className="flex flex-wrap gap-1.5">
            {plant.keySupplyZones.map((zone, idx) => (
              <span 
                key={idx}
                className="px-2.5 py-1 bg-slate-950 border border-slate-800 rounded-lg text-xs text-slate-300 font-medium"
              >
                📍 {zone}
              </span>
            ))}
          </div>
        </div>

        {/* Manager & Contact */}
        <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
          <div>
            <span className="text-[10px] uppercase font-bold text-slate-400 block">Plant In-Charge:</span>
            <div className="text-sm font-bold text-white">{plant.manager.name}</div>
            <div className="text-slate-400 text-[11px]">{plant.manager.email}</div>
          </div>

          <a
            href={`tel:${plant.manager.phone}`}
            className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-orange-400 rounded-xl font-bold flex items-center gap-2 border border-slate-700 w-fit"
          >
            <Phone className="w-3.5 h-3.5" /> Call: {plant.manager.phone}
          </a>
        </div>

        {/* Action Buttons */}
        <div className="pt-2 border-t border-slate-800 flex items-center justify-end gap-3">
          <button
            onClick={() => {
              onClose();
              onOpenDashboard(plant);
            }}
            className="px-4 py-2.5 bg-slate-800 hover:bg-slate-700 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 border border-slate-700"
          >
            <Activity className="w-3.5 h-3.5 text-emerald-400" /> Launch Plant SCADA
          </button>

          <button
            onClick={() => {
              onClose();
              onBookFromPlant(plant);
            }}
            className="px-5 py-2.5 bg-gradient-to-r from-orange-600 to-amber-600 hover:from-orange-500 hover:to-amber-500 text-white text-xs font-black rounded-xl shadow-lg shadow-orange-600/30 flex items-center gap-1.5"
          >
            <Truck className="w-3.5 h-3.5" /> Book Concrete from {plant.shortName}
          </button>
        </div>

      </div>
    </div>
  );
};
