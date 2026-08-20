import React from 'react';
import { Building2, MapPin, ShieldCheck, ArrowRight } from 'lucide-react';
import { Plant } from '../types';

interface DashboardSimpleProps {
  plants: Plant[];
  onNavigateToStockReport?: () => void;
}

export const DashboardSimple: React.FC<DashboardSimpleProps> = ({
  plants,
  onNavigateToStockReport
}) => {
  return (
    <div className="space-y-6">
      
      {/* 1. Header Banner */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-50 text-[#0F6A3D] border border-emerald-200 flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5" /> 6 Batching Plants Network
            </span>
            <span className="text-xs text-slate-500 font-medium">
              Goa & Karnataka Operations
            </span>
          </div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight mt-1.5">
            CEMX INDIA Ready-Mix Concrete Operations
          </h1>
          <p className="text-sm text-slate-600">
            Regional batching plants network and manufacturing hub distribution.
          </p>
        </div>

        {onNavigateToStockReport && (
          <button
            onClick={onNavigateToStockReport}
            className="px-4 py-2.5 rounded-xl bg-[#0F6A3D] hover:bg-[#0D5C34] text-white text-xs font-bold flex items-center gap-2 shadow-sm transition-all self-start md:self-auto cursor-pointer"
          >
            Go to Stock Report
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      {/* 2. The 6 Plants Showcase Cards */}
      <div>
        <div className="flex items-center justify-between mb-3 px-1">
          <div className="flex items-center gap-2">
            <Building2 className="w-4 h-4 text-[#0F6A3D]" />
            <h2 className="text-xs font-black uppercase tracking-wider text-slate-700">
              6 Operational Batching Plants
            </h2>
          </div>
          <span className="text-xs text-slate-500 font-medium">
            Total {plants.length} Locations • Active
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-3.5">
          {plants.map((p, idx) => {
            return (
              <div
                key={p.id}
                className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm hover:shadow-md hover:border-emerald-500/50 transition-all flex flex-col justify-between group"
              >
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-[10px] font-black font-mono px-2 py-0.5 rounded-md bg-slate-100 text-slate-600 border border-slate-200">
                      0{idx + 1}
                    </span>
                    <span className="flex items-center gap-1 text-[10px] font-bold text-[#0F6A3D] bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                      Active
                    </span>
                  </div>

                  <h3 className="text-sm font-black text-slate-900 group-hover:text-[#0F6A3D] transition-colors leading-tight">
                    {p.name}
                  </h3>
                </div>

                <div className="mt-3 pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                  <span className="text-slate-500 text-[11px]">Plant #{idx + 1}</span>
                  <span className="font-bold text-[#0F6A3D] text-[11px]">
                    Operational
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* 3. The 6 Plants Regional Picture */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden p-2 sm:p-3">
        <div className="p-3 pb-2 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <MapPin className="w-4 h-4 text-[#0F6A3D]" />
            <h3 className="text-sm font-bold text-slate-900">
              CemXindia 6 Plants Regional Logistics Map
            </h3>
          </div>
          <span className="text-xs font-medium text-slate-500">
            Goa & Karnataka Regional Hubs
          </span>
        </div>

        <div className="relative rounded-xl overflow-hidden border border-slate-100 bg-slate-900 shadow-inner">
          <img
            src="/src/assets/images/cemx_plants_map_1787209159057.jpg"
            alt="CemXindia 6 Plants Map"
            referrerPolicy="no-referrer"
            className="w-full h-auto object-cover max-h-[620px] rounded-xl"
          />
        </div>
      </div>

    </div>
  );
};
