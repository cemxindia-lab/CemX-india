import React, { useState, useMemo } from 'react';
import { 
  FileText, 
  FileSpreadsheet, 
  Printer, 
  Calendar, 
  Building2, 
  Filter, 
  Download, 
  TrendingUp, 
  Layers, 
  CheckCircle2,
  Search,
  SlidersHorizontal,
  FileCode2,
  Eye
} from 'lucide-react';
import { Plant, StockEntry, MaterialName } from '../types';
import { ALL_MATERIALS, MATERIAL_CONFIGS } from '../data/materialsData';
import { exportToExcel, exportToCSV } from '../lib/exportUtils';

interface ReportsModuleProps {
  plants: Plant[];
  stockEntries: StockEntry[];
}

export const ReportsModule: React.FC<ReportsModuleProps> = ({
  plants,
  stockEntries
}) => {
  const todayStr = useMemo(() => new Date().toISOString().split('T')[0], []);
  
  // Date 7 days ago
  const sevenDaysAgoStr = useMemo(() => {
    const d = new Date();
    d.setDate(d.getDate() - 7);
    return d.toISOString().split('T')[0];
  }, []);

  const [reportType, setReportType] = useState<'daily' | 'monthly' | 'plant-wise' | 'material-audit'>('daily');
  const [selectedPlantId, setSelectedPlantId] = useState<string>('all');
  const [selectedMaterial, setSelectedMaterial] = useState<string>('all');
  const [fromDate, setFromDate] = useState<string>(sevenDaysAgoStr);
  const [toDate, setToDate] = useState<string>(todayStr);

  const plantMap = useMemo(() => new Map(plants.map(p => [p.id, p])), [plants]);

  // Filtered entries
  const filteredData = useMemo(() => {
    return stockEntries.filter(entry => {
      if (selectedPlantId !== 'all' && entry.plant_id !== selectedPlantId) return false;
      if (selectedMaterial !== 'all' && entry.material !== selectedMaterial) return false;
      if (fromDate && entry.date < fromDate) return false;
      if (toDate && entry.date > toDate) return false;
      return true;
    }).sort((a, b) => b.date.localeCompare(a.date));
  }, [stockEntries, selectedPlantId, selectedMaterial, fromDate, toDate]);

  // Summary Totals
  const totals = useMemo(() => {
    const solidEntries = filteredData.filter(e => e.unit !== 'Ltr');
    const liquidEntries = filteredData.filter(e => e.unit === 'Ltr');

    return {
      solid: {
        opening: Math.round(solidEntries.reduce((sum, e) => sum + (Number(e.opening) || 0), 0) * 10) / 10,
        inward: Math.round(solidEntries.reduce((sum, e) => sum + (Number(e.inward) || 0), 0) * 10) / 10,
        consumption: Math.round(solidEntries.reduce((sum, e) => sum + (Number(e.consumption) || 0), 0) * 10) / 10,
        closing: Math.round(solidEntries.reduce((sum, e) => sum + (Number(e.closing) || 0), 0) * 10) / 10
      },
      liquid: {
        opening: Math.round(liquidEntries.reduce((sum, e) => sum + (Number(e.opening) || 0), 0)),
        inward: Math.round(liquidEntries.reduce((sum, e) => sum + (Number(e.inward) || 0), 0)),
        consumption: Math.round(liquidEntries.reduce((sum, e) => sum + (Number(e.consumption) || 0), 0)),
        closing: Math.round(liquidEntries.reduce((sum, e) => sum + (Number(e.closing) || 0), 0))
      }
    };
  }, [filteredData]);

  const handleExportExcel = () => {
    const title = `CEMX_${reportType.toUpperCase()}_Stock_Report`;
    exportToExcel(filteredData, plants, title, 'Audit Report');
  };

  const handleExportCSV = () => {
    exportToCSV(filteredData, plants, `CEMX_${reportType.toUpperCase()}_Stock_Data`);
  };

  return (
    <div className="space-y-6 pb-12">
      
      {/* Top Header */}
      <div className="glass-panel p-5 rounded-2xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-xl sm:text-2xl font-black text-white tracking-tight">
              Audit & Inventory Reports
            </h2>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-[#0F6A3D] text-white">
              Official ERP Export
            </span>
          </div>
          <p className="text-xs sm:text-sm text-white/60 mt-1">
            Generate formal mass balance reconciliation sheets, consumption ledgers, and raw material audits.
          </p>
        </div>

        {/* Action Export Buttons */}
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            id="report-export-excel-btn"
            onClick={handleExportExcel}
            className="px-4 py-2.5 rounded-xl bg-[#0F6A3D] hover:bg-[#12804A] text-white text-xs font-bold flex items-center gap-2 transition-all shadow-lg shadow-[#0F6A3D]/30"
          >
            <FileSpreadsheet className="w-4 h-4" />
            <span>Export to Excel (.xlsx)</span>
          </button>

          <button
            onClick={handleExportCSV}
            className="px-3.5 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-bold text-white flex items-center gap-2 transition-all"
          >
            <Download className="w-4 h-4 text-[#0F6A3D]" />
            <span>Export CSV</span>
          </button>

          <button
            onClick={() => window.print()}
            className="px-3.5 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-bold text-white flex items-center gap-2 transition-all no-print"
          >
            <Printer className="w-4 h-4 text-white/70" />
            <span>Print Ledger</span>
          </button>
        </div>
      </div>

      {/* Filter Matrix Card */}
      <div className="glass-panel p-5 rounded-2xl space-y-4">
        
        {/* Report Type Selector Tabs */}
        <div className="flex flex-wrap gap-2 border-b border-white/10 pb-4">
          {[
            { id: 'daily', label: 'Daily Stock Report', icon: Calendar },
            { id: 'monthly', label: 'Monthly Consumption Ledger', icon: TrendingUp },
            { id: 'plant-wise', label: 'Plant-wise Comparative Report', icon: Building2 },
            { id: 'material-audit', label: 'Material Specific Audit', icon: Layers }
          ].map(tab => {
            const Icon = tab.icon;
            const isSelected = reportType === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setReportType(tab.id as any)}
                className={`
                  flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all
                  ${isSelected 
                    ? 'bg-[#0F6A3D] text-white shadow-md shadow-[#0F6A3D]/30 border border-[#0F6A3D]' 
                    : 'bg-white/5 text-white/70 hover:text-white hover:bg-white/10 border border-transparent'}
                `}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Filter Inputs Bar */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pt-1">
          
          {/* Plant Filter */}
          <div className="space-y-1.5">
            <label className="block text-xs font-bold uppercase tracking-wider text-white/60">
              Filter by Plant
            </label>
            <select
              value={selectedPlantId}
              onChange={(e) => setSelectedPlantId(e.target.value)}
              className="w-full h-10 px-3 rounded-xl glass-input text-xs font-bold text-white cursor-pointer"
            >
              <option value="all" className="bg-[#161616]">All Plants (Consolidated)</option>
              {plants.map((plant) => (
                <option key={plant.id} value={plant.id} className="bg-[#161616]">
                  {plant.name} ({plant.code})
                </option>
              ))}
            </select>
          </div>

          {/* Material Filter */}
          <div className="space-y-1.5">
            <label className="block text-xs font-bold uppercase tracking-wider text-white/60">
              Filter by Material
            </label>
            <select
              value={selectedMaterial}
              onChange={(e) => setSelectedMaterial(e.target.value)}
              className="w-full h-10 px-3 rounded-xl glass-input text-xs font-bold text-white cursor-pointer"
            >
              <option value="all" className="bg-[#161616]">All Materials (8 Types)</option>
              {ALL_MATERIALS.map((mat) => (
                <option key={mat} value={mat} className="bg-[#161616]">
                  {mat} ({MATERIAL_CONFIGS[mat].unit})
                </option>
              ))}
            </select>
          </div>

          {/* From Date */}
          <div className="space-y-1.5">
            <label className="block text-xs font-bold uppercase tracking-wider text-white/60">
              From Date
            </label>
            <input
              type="date"
              value={fromDate}
              onChange={(e) => setFromDate(e.target.value)}
              className="w-full h-10 px-3 rounded-xl glass-input text-xs font-mono font-bold text-white"
            />
          </div>

          {/* To Date */}
          <div className="space-y-1.5">
            <label className="block text-xs font-bold uppercase tracking-wider text-white/60">
              To Date
            </label>
            <input
              type="date"
              value={toDate}
              onChange={(e) => setToDate(e.target.value)}
              className="w-full h-10 px-3 rounded-xl glass-input text-xs font-mono font-bold text-white"
            />
          </div>

        </div>

      </div>

      {/* Aggregate Totals Ribbon */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        
        <div className="glass-panel p-4 rounded-2xl">
          <div className="text-[10px] font-bold text-white/50 uppercase">Consolidated Opening</div>
          <div className="text-xl font-black text-white font-mono mt-1">
            {totals.solid.opening.toLocaleString()} <span className="text-xs font-normal text-white/60">MT</span>
          </div>
          <div className="text-[10px] text-white/40 mt-0.5">{totals.liquid.opening.toLocaleString()} Ltr Liquid</div>
        </div>

        <div className="glass-panel p-4 rounded-2xl">
          <div className="text-[10px] font-bold text-white/50 uppercase">Consolidated Inward</div>
          <div className="text-xl font-black text-emerald-400 font-mono mt-1">
            +{totals.solid.inward.toLocaleString()} <span className="text-xs font-normal text-emerald-500/70">MT</span>
          </div>
          <div className="text-[10px] text-emerald-400/60 mt-0.5">+{totals.liquid.inward.toLocaleString()} Ltr Received</div>
        </div>

        <div className="glass-panel p-4 rounded-2xl">
          <div className="text-[10px] font-bold text-white/50 uppercase">Consolidated Consumption</div>
          <div className="text-xl font-black text-rose-300 font-mono mt-1">
            -{totals.solid.consumption.toLocaleString()} <span className="text-xs font-normal text-rose-400/70">MT</span>
          </div>
          <div className="text-[10px] text-rose-400/60 mt-0.5">-{totals.liquid.consumption.toLocaleString()} Ltr Batched</div>
        </div>

        <div className="glass-panel p-4 rounded-2xl border-[#0F6A3D]/40 bg-[#0F6A3D]/10">
          <div className="text-[10px] font-bold text-white/70 uppercase">Consolidated Closing</div>
          <div className="text-xl font-black text-white font-mono mt-1">
            {totals.solid.closing.toLocaleString()} <span className="text-xs font-normal text-emerald-300">MT</span>
          </div>
          <div className="text-[10px] text-emerald-300/80 mt-0.5">{totals.liquid.closing.toLocaleString()} Ltr In Stock</div>
        </div>

      </div>

      {/* Official Audit Printable Ledger Table */}
      <div className="glass-panel rounded-2xl overflow-hidden border border-white/10">
        
        {/* Printable Header (Visible on print) */}
        <div className="p-5 bg-black/40 border-b border-white/10 flex items-center justify-between">
          <div>
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-[#0F6A3D]" />
              CEMX INDIA — Audit Stock Log
            </h3>
            <p className="text-xs text-white/50">
              Showing {filteredData.length} records from {fromDate} to {toDate}
            </p>
          </div>

          <div className="text-right text-xs font-mono text-white/50">
            Exported by: CEMX Central SCADA System
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[750px]">
            <thead>
              <tr className="bg-black/60 text-white/60 text-[11px] font-bold uppercase tracking-wider border-b border-white/10">
                <th className="py-3 px-4 w-12 text-center">#</th>
                <th className="py-3 px-4">Date</th>
                <th className="py-3 px-4">Plant</th>
                <th className="py-3 px-4">Material</th>
                <th className="py-3 px-4 text-center">Unit</th>
                <th className="py-3 px-4 text-right">Opening</th>
                <th className="py-3 px-4 text-right">Inward</th>
                <th className="py-3 px-4 text-right">Consumption</th>
                <th className="py-3 px-4 text-right bg-[#0F6A3D]/10">Closing Stock</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-white/5 text-xs">
              {filteredData.length === 0 ? (
                <tr>
                  <td colSpan={9} className="py-12 text-center text-white/40">
                    No stock records found for the selected filter parameters.
                  </td>
                </tr>
              ) : (
                filteredData.map((item, idx) => {
                  const plant = plantMap.get(item.plant_id);
                  return (
                    <tr key={item.id || idx} className="hover:bg-white/[0.02] transition-colors">
                      <td className="py-3 px-4 text-center text-white/40 font-mono text-[11px]">
                        {idx + 1}
                      </td>
                      <td className="py-3 px-4 font-mono text-white/80 font-semibold">
                        {item.date}
                      </td>
                      <td className="py-3 px-4">
                        <span className="font-bold text-white">{plant?.name || item.plant_id}</span>
                        <span className="text-[10px] text-white/40 ml-1.5 font-mono">({plant?.code || ''})</span>
                      </td>
                      <td className="py-3 px-4 font-bold text-white">
                        {item.material}
                      </td>
                      <td className="py-3 px-4 text-center">
                        <span className="px-1.5 py-0.5 rounded text-[10px] font-mono bg-white/10 text-white/70">
                          {item.unit || 'MT'}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right font-mono text-white/80">
                        {Number(item.opening).toLocaleString()}
                      </td>
                      <td className="py-3 px-4 text-right font-mono text-emerald-400">
                        +{Number(item.inward).toLocaleString()}
                      </td>
                      <td className="py-3 px-4 text-right font-mono text-rose-300">
                        -{Number(item.consumption).toLocaleString()}
                      </td>
                      <td className="py-3 px-4 text-right font-mono font-bold text-white bg-[#0F6A3D]/10">
                        {Number(item.closing).toLocaleString()}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Printable Authorization Box */}
        <div className="p-6 bg-black/50 border-t border-white/10 grid grid-cols-3 gap-6 text-xs text-white/60 pt-8">
          <div className="border-t border-white/20 pt-2 text-center">
            <div className="font-bold text-white">Prepared By</div>
            <div className="text-[10px] text-white/40">Plant Stock Controller</div>
          </div>
          <div className="border-t border-white/20 pt-2 text-center">
            <div className="font-bold text-white">Verified By</div>
            <div className="text-[10px] text-white/40">Quality & Technical Head</div>
          </div>
          <div className="border-t border-white/20 pt-2 text-center">
            <div className="font-bold text-white">Authorized Signatory</div>
            <div className="text-[10px] text-white/40">CEMX INDIA General Manager</div>
          </div>
        </div>

      </div>

    </div>
  );
};
