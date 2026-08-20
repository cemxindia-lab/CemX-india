import React, { useState } from 'react';
import { 
  Layers, 
  CheckCircle2, 
  Sparkles, 
  ShieldCheck, 
  Droplets, 
  ArrowRight, 
  Download, 
  Search, 
  Filter,
  Truck
} from 'lucide-react';
import { CONCRETE_PRODUCTS } from '../data/productsData';
import { ConcreteProduct } from '../types';

interface ProductCatalogProps {
  onBookProduct: (productName: string) => void;
}

export const ProductCatalog: React.FC<ProductCatalogProps> = ({ onBookProduct }) => {
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');

  const categories = [
    { id: 'all', label: 'All Mix Designs' },
    { id: 'High Performance', label: 'High Performance' },
    { id: 'Specialty', label: 'Specialty Concrete' },
    { id: 'Green Concrete', label: 'Green / Low Carbon' },
    { id: 'Pavements', label: 'Pavements & Highways' },
    { id: 'Standard RMC', label: 'Standard IS Grades' },
  ];

  const filteredProducts = CONCRETE_PRODUCTS.filter(p => {
    const matchesCategory = selectedCategory === 'all' || p.category === selectedCategory;
    const matchesSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          p.features.some(f => f.toLowerCase().includes(searchQuery.toLowerCase())) ||
                          p.primaryApplications.some(a => a.toLowerCase().includes(searchQuery.toLowerCase()));
    return matchesCategory && matchesSearch;
  });

  return (
    <div className="py-12 bg-slate-950 text-white" id="products-catalog-section">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-slate-800 pb-8">
          <div>
            <span className="px-3 py-1 rounded-full text-xs font-bold bg-orange-500/20 text-orange-400 border border-orange-500/30 uppercase tracking-wider">
              Engineering & Material Science
            </span>
            <h2 className="text-3xl sm:text-4xl font-black text-white tracking-tight mt-2">
              Engineered Concrete Solutions
            </h2>
            <p className="text-sm sm:text-base text-slate-400 mt-1 max-w-2xl">
              From self-compacting SilkFlow™ to marine-grade AquaShield™, every batch is automated via computer SCADA batching systems across all 6 CemX plants.
            </p>
          </div>

          {/* Search bar */}
          <div className="relative w-full md:w-80">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search by grade, application, feature..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-3 py-2.5 bg-slate-900 border border-slate-800 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-orange-500"
            />
          </div>
        </div>

        {/* Category Filters */}
        <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setSelectedCategory(cat.id)}
              className={`px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
                selectedCategory === cat.id
                  ? 'bg-orange-500 text-white shadow-lg shadow-orange-500/30'
                  : 'bg-slate-900 text-slate-300 hover:bg-slate-800 hover:text-white border border-slate-800'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        {/* Product Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredProducts.map((prod) => (
            <div
              key={prod.id}
              className="bg-slate-900/90 border border-slate-800 rounded-3xl p-6 shadow-xl hover:border-orange-500/50 transition-all flex flex-col justify-between group"
            >
              <div className="space-y-4">
                
                {/* Card Top Pill */}
                <div className="flex items-center justify-between">
                  <span className="px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-slate-950 text-orange-400 border border-slate-800">
                    {prod.category}
                  </span>
                  <span className="text-xs font-mono font-bold text-emerald-400 bg-emerald-950 px-2 py-0.5 rounded border border-emerald-800">
                    {prod.characteristicStrengthMpa} MPa (28-Day)
                  </span>
                </div>

                {/* Title */}
                <div>
                  <h3 className="text-lg font-black text-white group-hover:text-orange-400 transition-colors">
                    {prod.name}
                  </h3>
                  <span className="text-xs text-slate-400 font-semibold block mt-0.5">
                    Grade Spec: <strong className="text-slate-200">{prod.grade}</strong>
                  </span>
                </div>

                {/* Key Spec Stats */}
                <div className="grid grid-cols-2 gap-2 text-xs bg-slate-950 p-3 rounded-2xl border border-slate-800/80">
                  <div>
                    <span className="text-[10px] text-slate-400 block uppercase">Target Slump</span>
                    <span className="font-bold text-white font-mono text-[11px] truncate block">{prod.targetSlumpMm}</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 block uppercase">W/C Ratio</span>
                    <span className="font-bold text-orange-400 font-mono text-[11px]">{prod.waterCementRatio} Max</span>
                  </div>
                </div>

                {/* Primary Applications */}
                <div>
                  <span className="text-[11px] font-bold uppercase text-slate-400 block mb-1.5">
                    Best Suited For:
                  </span>
                  <div className="space-y-1">
                    {prod.primaryApplications.slice(0, 3).map((app, idx) => (
                      <div key={idx} className="flex items-center gap-1.5 text-xs text-slate-300">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                        <span className="truncate">{app}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Technical Features */}
                <div className="border-t border-slate-800/80 pt-3">
                  <ul className="space-y-1 text-[11px] text-slate-400 list-disc list-inside">
                    {prod.features.slice(0, 2).map((feat, idx) => (
                      <li key={idx} className="truncate">{feat}</li>
                    ))}
                  </ul>
                </div>

              </div>

              {/* Action Button */}
              <div className="pt-6 border-t border-slate-800 mt-6">
                <button
                  onClick={() => onBookProduct(prod.name)}
                  className="w-full py-2.5 px-4 rounded-xl bg-orange-600/90 hover:bg-orange-500 text-white text-xs font-bold flex items-center justify-center gap-2 transition-all shadow-md shadow-orange-600/20"
                >
                  <Truck className="w-3.5 h-3.5" />
                  <span>Request Mix Quotation</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>

            </div>
          ))}
        </div>

      </div>
    </div>
  );
};
