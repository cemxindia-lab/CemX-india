import React from 'react';
import { 
  Building2, 
  MapPin, 
  Phone, 
  Mail, 
  ShieldCheck, 
  Truck, 
  ExternalLink, 
  Heart,
  Globe,
  Award
} from 'lucide-react';
import { PlantInfo } from '../types';

interface FooterProps {
  plants: PlantInfo[];
  onSelectPlant: (plant: PlantInfo) => void;
  onNavigateTab: (tab: 'home' | 'plants' | 'products' | 'calculator' | 'quality' | 'dashboard') => void;
}

export const Footer: React.FC<FooterProps> = ({
  plants,
  onSelectPlant,
  onNavigateTab
}) => {
  return (
    <footer className="bg-slate-950 text-slate-400 border-t border-slate-800 text-xs">
      {/* 6 Plants Strip */}
      <div className="bg-slate-900/90 border-b border-slate-800 py-8 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <span className="text-xs font-black uppercase text-orange-400 tracking-widest flex items-center gap-1.5">
              <Building2 className="w-4 h-4" /> 6 Operational Batching Plants across Goa & Karnataka
            </span>
            <span className="text-slate-400 text-xs">
              Direct Central Dispatch: <a href="tel:+918202570000" className="text-white font-bold hover:text-orange-400">+91 820 257 0000</a>
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {plants.map((plant) => (
              <div 
                key={plant.id} 
                className="bg-slate-950 p-3.5 rounded-2xl border border-slate-800/80 hover:border-orange-500/40 transition-colors cursor-pointer group"
                onClick={() => {
                  onSelectPlant(plant);
                  onNavigateTab('plants');
                }}
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="font-bold text-white group-hover:text-orange-400 text-xs flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full" style={{ backgroundColor: plant.color }} />
                    {plant.name}
                  </span>
                  <span className="text-[10px] font-mono text-emerald-400 bg-emerald-950 px-1.5 py-0.5 rounded">
                    {plant.capacityM3PerHour} m³/h
                  </span>
                </div>
                <p className="text-[11px] text-slate-400 truncate">{plant.address}</p>
                <div className="flex items-center justify-between text-[10px] text-slate-500 mt-2 pt-1.5 border-t border-slate-900">
                  <span>🛣️ {plant.highway.split('(')[0]}</span>
                  <span className="text-orange-400 font-medium">View SCADA</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Main Footer Links */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          
          {/* Brand Info */}
          <div className="space-y-3">
            <div className="flex items-baseline">
              <span className="text-2xl font-black text-white">CemX</span>
              <span className="text-2xl font-extrabold text-orange-500 ml-0.5">india</span>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed">
              A United Readymix Concrete Venture. Delivering computer-controlled, NABL certified Ready-Mix Concrete across Goa and Karnataka with 6 state-of-the-art batching plants and 105+ transit mixer trucks.
            </p>
            <div className="flex items-center gap-2 text-emerald-400 text-xs font-semibold pt-1">
              <ShieldCheck className="w-4 h-4" /> ISO 9001:2015 & NABL Accredited
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-white mb-3">Quick Navigation</h4>
            <ul className="space-y-2">
              <li>
                <button onClick={() => onNavigateTab('home')} className="hover:text-orange-400 transition-colors">
                  Home & Overview
                </button>
              </li>
              <li>
                <button onClick={() => onNavigateTab('dashboard')} className="hover:text-orange-400 transition-colors text-orange-400 font-bold flex items-center gap-1">
                  <span>6-Plant Live Command Dashboard</span>
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                </button>
              </li>
              <li>
                <button onClick={() => onNavigateTab('plants')} className="hover:text-orange-400 transition-colors">
                  Our 6 Batching Plants
                </button>
              </li>
              <li>
                <button onClick={() => onNavigateTab('products')} className="hover:text-orange-400 transition-colors">
                  Concrete Mix Designs & Brands
                </button>
              </li>
              <li>
                <button onClick={() => onNavigateTab('calculator')} className="hover:text-orange-400 transition-colors">
                  Concrete Volume Calculator
                </button>
              </li>
              <li>
                <button onClick={() => onNavigateTab('quality')} className="hover:text-orange-400 transition-colors">
                  NABL Quality Lab Testing
                </button>
              </li>
            </ul>
          </div>

          {/* Specialty Brands */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-white mb-3">Specialty Brands</h4>
            <ul className="space-y-1.5 text-slate-400">
              <li><strong className="text-slate-200">ArmaCrete™</strong> – High-Strength Columns</li>
              <li><strong className="text-slate-200">SilkFlow™</strong> – Self-Compacting SCC</li>
              <li><strong className="text-slate-200">AquaShield™</strong> – Waterproof Concrete</li>
              <li><strong className="text-slate-200">PaveCrete™</strong> – Highway PQC</li>
              <li><strong className="text-slate-200">EcoBlend-RMC</strong> – Low-Carbon Green</li>
              <li><strong className="text-slate-200">CanvaCrete™</strong> – Architectural Stamped</li>
              <li><strong className="text-slate-200">ThermaGuard™</strong> – Low Heat Mass Pour</li>
              <li><strong className="text-slate-200">FibreForce™</strong> – Fiber Reinforced</li>
            </ul>
          </div>

          {/* 24/7 Dispatch Central */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-white">Central Dispatch Desk</h4>
            <p className="text-xs text-slate-400">
              For immediate pour bookings, mixer truck route tracking, and technical mix consulting:
            </p>
            <div className="space-y-2">
              <a href="tel:+918202570000" className="flex items-center gap-2 text-white font-bold hover:text-orange-400">
                <Phone className="w-3.5 h-3.5 text-orange-400" /> +91 820 257 0000 / +91 98452 77310
              </a>
              <a href="mailto:dispatch@cemxindia.com" className="flex items-center gap-2 text-slate-300 hover:text-orange-400">
                <Mail className="w-3.5 h-3.5 text-orange-400" /> dispatch@cemxindia.com
              </a>
              <div className="text-slate-400 flex items-center gap-2">
                <MapPin className="w-3.5 h-3.5 text-orange-400" /> Shivalli Industrial Area, Manipal, Karnataka - 576104
              </div>
            </div>
          </div>

        </div>

        {/* Bottom copyright */}
        <div className="border-t border-slate-900 mt-10 pt-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-slate-500 text-[11px]">
          <div>
            © {new Date().getFullYear()} CemXindia (A United Readymix Concrete Venture). All rights reserved.
          </div>
          <div className="flex items-center gap-4">
            <span>IS 456:2000 Conforming</span>
            <span>•</span>
            <span>QCI Ready-Mix Quality Standard</span>
            <span>•</span>
            <span>Bureau of Indian Standards</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
