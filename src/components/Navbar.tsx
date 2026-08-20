import React from 'react';
import { 
  Building2, 
  MapPin, 
  Layers, 
  Calculator, 
  FlaskConical, 
  Phone, 
  LayoutDashboard, 
  ShieldCheck, 
  Activity,
  Menu,
  X,
  Truck,
  ExternalLink
} from 'lucide-react';
import { PlantInfo } from '../types';

interface NavbarProps {
  activeTab: 'home' | 'plants' | 'products' | 'calculator' | 'quality' | 'dashboard';
  setActiveTab: (tab: 'home' | 'plants' | 'products' | 'calculator' | 'quality' | 'dashboard') => void;
  selectedPlant: PlantInfo | null;
  setSelectedPlant: (plant: PlantInfo | null) => void;
  plants: PlantInfo[];
  onOpenBooking: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  setActiveTab,
  selectedPlant,
  setSelectedPlant,
  plants,
  onOpenBooking
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false);
  const [plantsDropdownOpen, setPlantsDropdownOpen] = React.useState(false);

  return (
    <header className="sticky top-0 z-50 bg-slate-900/95 backdrop-blur-md border-b border-slate-800 text-white shadow-xl">
      {/* Top Notification Bar */}
      <div className="bg-gradient-to-r from-orange-600 via-amber-600 to-orange-700 px-4 py-1 text-xs text-white font-medium">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <span className="inline-flex items-center px-1.5 py-0.5 rounded-full bg-white/20 text-white text-[10px] font-bold uppercase tracking-wider animate-pulse">
              Live Fleet
            </span>
            <span className="truncate">
              ⚡ Central Dispatch Active: 6 Batching Plants operating across Goa & Karnataka | 105+ Transit Mixers Connected
            </span>
          </div>
          <div className="hidden md:flex items-center space-x-4 text-xs">
            <a href="tel:+918202570000" className="hover:underline flex items-center gap-1 font-semibold">
              <Phone className="w-3 h-3" /> 24/7 Dispatch: +91 820 257 0000
            </a>
            <span className="text-orange-200">|</span>
            <span className="flex items-center gap-1 text-orange-100">
              <ShieldCheck className="w-3 h-3" /> NABL & ISO 9001:2015 Certified
            </span>
          </div>
        </div>
      </div>

      {/* Main Navbar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          
          {/* Logo Brand */}
          <div 
            className="flex items-center space-x-3 cursor-pointer group"
            onClick={() => setActiveTab('home')}
            id="brand-logo-btn"
          >
            <div className="relative flex items-center justify-center w-12 h-12 rounded-xl bg-gradient-to-br from-slate-800 to-slate-950 border border-orange-500/40 shadow-inner group-hover:border-orange-400 transition-all">
              <span className="text-2xl font-black tracking-tight text-white">
                C<span className="text-orange-500">X</span>
              </span>
              <div className="absolute -top-1 -right-1 w-3 h-3 bg-emerald-500 rounded-full border-2 border-slate-900 animate-ping" />
              <div className="absolute -top-1 -right-1 w-3 h-3 bg-emerald-500 rounded-full border-2 border-slate-900" />
            </div>
            
            <div className="flex flex-col">
              <div className="flex items-baseline">
                <span className="text-2xl font-black tracking-tight text-white group-hover:text-slate-100 transition-colors">
                  CemX
                </span>
                <span className="text-2xl font-extrabold text-orange-500 ml-0.5 tracking-tight">
                  india
                </span>
              </div>
              <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-widest leading-tight -mt-0.5">
                A United Readymix Concrete Venture
              </span>
            </div>
          </div>

          {/* Desktop Nav Links */}
          <nav className="hidden lg:flex items-center space-x-1">
            <button
              id="nav-home-btn"
              onClick={() => setActiveTab('home')}
              className={`px-3.5 py-2 rounded-lg text-sm font-medium transition-all ${
                activeTab === 'home'
                  ? 'bg-orange-500 text-white shadow-md shadow-orange-500/20'
                  : 'text-slate-300 hover:text-white hover:bg-slate-800'
              }`}
            >
              Home
            </button>

            {/* Plants Dropdown */}
            <div className="relative group" onMouseLeave={() => setPlantsDropdownOpen(false)}>
              <button
                id="nav-plants-btn"
                onClick={() => {
                  setActiveTab('plants');
                  setPlantsDropdownOpen(!plantsDropdownOpen);
                }}
                onMouseEnter={() => setPlantsDropdownOpen(true)}
                className={`px-3.5 py-2 rounded-lg text-sm font-medium flex items-center gap-1.5 transition-all ${
                  activeTab === 'plants'
                    ? 'bg-orange-500 text-white shadow-md shadow-orange-500/20'
                    : 'text-slate-300 hover:text-white hover:bg-slate-800'
                }`}
              >
                <MapPin className="w-4 h-4 text-orange-400" />
                6 Batching Plants
                <span className="bg-slate-800 text-orange-400 text-[11px] px-1.5 py-0.5 rounded-full font-bold border border-orange-500/30">
                  6
                </span>
              </button>

              {plantsDropdownOpen && (
                <div className="absolute left-0 mt-1 w-72 bg-slate-900 rounded-xl shadow-2xl border border-slate-800 p-2 z-50 divide-y divide-slate-800 animate-in fade-in slide-in-from-top-2 duration-150">
                  <div className="px-3 py-2 text-xs font-semibold text-slate-400 uppercase tracking-wider flex justify-between items-center">
                    <span>Active Locations (Goa & KA)</span>
                    <span className="text-emerald-400 text-[10px]">100% Online</span>
                  </div>
                  <div className="py-1 space-y-0.5">
                    {plants.map((plant) => (
                      <button
                        key={plant.id}
                        id={`nav-plant-item-${plant.id}`}
                        onClick={() => {
                          setSelectedPlant(plant);
                          setActiveTab('plants');
                          setPlantsDropdownOpen(false);
                        }}
                        className="w-full text-left px-3 py-2 rounded-lg hover:bg-slate-800 transition-colors flex items-center justify-between group/item"
                      >
                        <div>
                          <div className="text-xs font-bold text-white group-hover/item:text-orange-400 flex items-center gap-1.5">
                            <span 
                              className="w-2 h-2 rounded-full" 
                              style={{ backgroundColor: plant.color }}
                            />
                            {plant.shortName}
                          </div>
                          <div className="text-[11px] text-slate-400">{plant.city}</div>
                        </div>
                        <span className="text-[10px] font-mono text-emerald-400 bg-emerald-950/60 px-1.5 py-0.5 rounded border border-emerald-800/40">
                          {plant.capacityM3PerHour} m³/h
                        </span>
                      </button>
                    ))}
                  </div>
                  <div className="pt-2 px-1">
                    <button
                      onClick={() => {
                        setActiveTab('dashboard');
                        setPlantsDropdownOpen(false);
                      }}
                      className="w-full py-1.5 bg-slate-800 hover:bg-orange-500/20 text-orange-400 text-xs font-medium rounded-lg text-center border border-orange-500/30 flex items-center justify-center gap-1"
                    >
                      <LayoutDashboard className="w-3.5 h-3.5" /> View Command Center
                    </button>
                  </div>
                </div>
              )}
            </div>

            <button
              id="nav-products-btn"
              onClick={() => setActiveTab('products')}
              className={`px-3.5 py-2 rounded-lg text-sm font-medium flex items-center gap-1.5 transition-all ${
                activeTab === 'products'
                  ? 'bg-orange-500 text-white shadow-md shadow-orange-500/20'
                  : 'text-slate-300 hover:text-white hover:bg-slate-800'
              }`}
            >
              <Layers className="w-4 h-4 text-orange-400" />
              Mix Designs & Products
            </button>

            <button
              id="nav-calculator-btn"
              onClick={() => setActiveTab('calculator')}
              className={`px-3.5 py-2 rounded-lg text-sm font-medium flex items-center gap-1.5 transition-all ${
                activeTab === 'calculator'
                  ? 'bg-orange-500 text-white shadow-md shadow-orange-500/20'
                  : 'text-slate-300 hover:text-white hover:bg-slate-800'
              }`}
            >
              <Calculator className="w-4 h-4 text-orange-400" />
              Volume Calculator
            </button>

            <button
              id="nav-quality-btn"
              onClick={() => setActiveTab('quality')}
              className={`px-3.5 py-2 rounded-lg text-sm font-medium flex items-center gap-1.5 transition-all ${
                activeTab === 'quality'
                  ? 'bg-orange-500 text-white shadow-md shadow-orange-500/20'
                  : 'text-slate-300 hover:text-white hover:bg-slate-800'
              }`}
            >
              <FlaskConical className="w-4 h-4 text-orange-400" />
              NABL Quality Lab
            </button>
          </nav>

          {/* Right Action Group: Dashboard & Instant Dispatch Booking */}
          <div className="hidden lg:flex items-center space-x-3">
            <button
              id="nav-command-dashboard-btn"
              onClick={() => setActiveTab('dashboard')}
              className={`px-4 py-2 rounded-xl text-sm font-bold flex items-center gap-2 border transition-all ${
                activeTab === 'dashboard'
                  ? 'bg-gradient-to-r from-orange-500 to-amber-500 text-white border-orange-400 shadow-lg shadow-orange-500/30'
                  : 'bg-slate-800 text-orange-400 border-orange-500/40 hover:bg-slate-750 hover:border-orange-400'
              }`}
            >
              <Activity className="w-4 h-4 text-emerald-400 animate-pulse" />
              <span>6-Plant Dashboard</span>
              <span className="bg-emerald-500/20 text-emerald-300 text-[10px] px-1.5 py-0.5 rounded font-mono uppercase tracking-wider">
                LIVE
              </span>
            </button>

            <button
              id="nav-book-dispatch-btn"
              onClick={onOpenBooking}
              className="px-4 py-2 rounded-xl text-sm font-bold bg-orange-600 hover:bg-orange-500 text-white shadow-lg shadow-orange-600/30 transition-all flex items-center gap-1.5 hover:scale-[1.02]"
            >
              <Truck className="w-4 h-4" />
              <span>Book Dispatch</span>
            </button>
          </div>

          {/* Mobile Menu Button */}
          <div className="lg:hidden flex items-center space-x-2">
            <button
              onClick={() => setActiveTab('dashboard')}
              className="p-2 rounded-lg bg-orange-500/20 text-orange-400 border border-orange-500/40 text-xs font-bold flex items-center gap-1"
            >
              <Activity className="w-3.5 h-3.5 text-emerald-400" /> Dashboard
            </button>
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
              aria-label="Toggle Menu"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>

        </div>
      </div>

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div className="lg:hidden bg-slate-900 border-b border-slate-800 px-4 pt-2 pb-6 space-y-3 animate-in slide-in-from-top duration-200">
          <div className="grid grid-cols-2 gap-2 pb-2">
            <button
              onClick={() => { setActiveTab('home'); setMobileMenuOpen(false); }}
              className={`p-3 rounded-lg text-left text-sm font-medium ${activeTab === 'home' ? 'bg-orange-500 text-white' : 'bg-slate-800 text-slate-200'}`}
            >
              Home
            </button>
            <button
              onClick={() => { setActiveTab('dashboard'); setMobileMenuOpen(false); }}
              className={`p-3 rounded-lg text-left text-sm font-medium flex items-center justify-between ${activeTab === 'dashboard' ? 'bg-orange-500 text-white' : 'bg-slate-800 text-orange-400 font-bold'}`}
            >
              <span>6-Plant Dashboard</span>
              <span className="w-2 h-2 bg-emerald-400 rounded-full animate-ping" />
            </button>
            <button
              onClick={() => { setActiveTab('plants'); setMobileMenuOpen(false); }}
              className={`p-3 rounded-lg text-left text-sm font-medium ${activeTab === 'plants' ? 'bg-orange-500 text-white' : 'bg-slate-800 text-slate-200'}`}
            >
              Our 6 Plants
            </button>
            <button
              onClick={() => { setActiveTab('products'); setMobileMenuOpen(false); }}
              className={`p-3 rounded-lg text-left text-sm font-medium ${activeTab === 'products' ? 'bg-orange-500 text-white' : 'bg-slate-800 text-slate-200'}`}
            >
              Mix Designs
            </button>
            <button
              onClick={() => { setActiveTab('calculator'); setMobileMenuOpen(false); }}
              className={`p-3 rounded-lg text-left text-sm font-medium ${activeTab === 'calculator' ? 'bg-orange-500 text-white' : 'bg-slate-800 text-slate-200'}`}
            >
              Volume Calculator
            </button>
            <button
              onClick={() => { setActiveTab('quality'); setMobileMenuOpen(false); }}
              className={`p-3 rounded-lg text-left text-sm font-medium ${activeTab === 'quality' ? 'bg-orange-500 text-white' : 'bg-slate-800 text-slate-200'}`}
            >
              Quality & Lab
            </button>
          </div>

          <div className="pt-2 border-t border-slate-800 flex flex-col gap-2">
            <button
              onClick={() => { onOpenBooking(); setMobileMenuOpen(false); }}
              className="w-full py-3 bg-orange-600 hover:bg-orange-500 text-white font-bold rounded-xl flex items-center justify-center gap-2 shadow-lg shadow-orange-600/30"
            >
              <Truck className="w-5 h-5" /> Book Concrete Dispatch
            </button>
            <a
              href="tel:+918202570000"
              className="w-full py-2.5 bg-slate-800 text-slate-300 font-semibold rounded-xl flex items-center justify-center gap-2 text-sm"
            >
              <Phone className="w-4 h-4 text-orange-400" /> Call Dispatch Desk
            </a>
          </div>
        </div>
      )}
    </header>
  );
};
