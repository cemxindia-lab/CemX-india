import React, { useState, useMemo } from 'react';
import { 
  CalendarCheck, 
  Building2, 
  Layers, 
  FileSpreadsheet, 
  FileText, 
  Download, 
  Calendar
} from 'lucide-react';
import { Plant, StockEntry } from '../types';
import { ALL_MATERIALS, MATERIAL_CONFIGS } from '../data/materialsData';
import { 
  MonthlyMaterialSummary, 
  exportMonthlyToExcel, 
  exportMonthlyToPDF 
} from '../lib/exportUtils';

interface MonthlyTotalQuantityModuleProps {
  plants: Plant[];
  stockEntries: StockEntry[];
}

export const MonthlyTotalQuantityModule: React.FC<MonthlyTotalQuantityModuleProps> = ({
  plants,
  stockEntries
}) => {
  // Current Date defaults
  const now = new Date();
  const [selectedYear, setSelectedYear] = useState<number>(now.getFullYear());
  const [selectedMonth, setSelectedMonth] = useState<number>(now.getMonth() + 1); // 1-12
  const [selectedPlantId, setSelectedPlantId] = useState<string>('all');

  const months = [
    { value: 1, name: 'January' },
    { value: 2, name: 'February' },
    { value: 3, name: 'March' },
    { value: 4, name: 'April' },
    { value: 5, name: 'May' },
    { value: 6, name: 'June' },
    { value: 7, name: 'July' },
    { value: 8, name: 'August' },
    { value: 9, name: 'September' },
    { value: 10, name: 'October' },
    { value: 11, name: 'November' },
    { value: 12, name: 'December' }
  ];

  const monthName = `${months.find(m => m.value === selectedMonth)?.name} ${selectedYear}`;
  const monthPrefix = `${selectedYear}-${String(selectedMonth).padStart(2, '0')}`;

  const selectedPlantName = useMemo(() => {
    if (selectedPlantId === 'all') return 'All 6 Batching Plants';
    return plants.find(p => p.id === selectedPlantId)?.name || 'Plant';
  }, [plants, selectedPlantId]);

  // Compute Monthly Material Summaries for the 8 materials
  const monthlyData: MonthlyMaterialSummary[] = useMemo(() => {
    // Filter stock entries for selected month & year and optional plant
    const entriesInMonth = stockEntries.filter(entry => {
      if (!entry.date.startsWith(monthPrefix)) return false;
      if (selectedPlantId !== 'all' && entry.plant_id !== selectedPlantId) return false;
      return true;
    });

    return ALL_MATERIALS.map(mat => {
      const matEntries = entriesInMonth.filter(e => e.material === mat);

      // Sum of inward during the month
      const totalInward = Math.round(matEntries.reduce((sum, e) => sum + (Number(e.inward) || 0), 0) * 10) / 10;

      // Sum of consumption during the month
      const totalConsumption = Math.round(matEntries.reduce((sum, e) => sum + (Number(e.consumption) || 0), 0) * 10) / 10;

      // Find the latest entry date in the month to get the 30th/31st month-end closing stock
      let closingStock = 0;
      if (matEntries.length > 0) {
        if (selectedPlantId !== 'all') {
          const sorted = [...matEntries].sort((a, b) => b.date.localeCompare(a.date));
          closingStock = sorted[0].closing;
        } else {
          // For All Plants, get the latest closing stock for each plant and sum them
          const latestPerPlant = new Map<string, StockEntry>();
          matEntries.forEach(entry => {
            const current = latestPerPlant.get(entry.plant_id);
            if (!current || entry.date > current.date) {
              latestPerPlant.set(entry.plant_id, entry);
            }
          });
          const sumClosing = Array.from(latestPerPlant.values()).reduce((acc, e) => acc + (Number(e.closing) || 0), 0);
          closingStock = Math.round(sumClosing * 10) / 10;
        }
      }

      return {
        material: mat,
        unit: MATERIAL_CONFIGS[mat]?.unit || 'MT',
        totalInward,
        totalConsumption,
        closingStock
      };
    });
  }, [stockEntries, monthPrefix, selectedPlantId]);

  // Export handlers (Excel, PDF, CSV)
  const handleExportExcel = () => {
    exportMonthlyToExcel(
      monthlyData,
      selectedPlantName,
      monthName,
      `CEMX_Monthly_Quantity_${monthName.replace(/\s+/g, '_')}`
    );
  };

  const handleExportPDF = () => {
    exportMonthlyToPDF(
      monthlyData,
      selectedPlantName,
      monthName,
      `CEMX_Monthly_Quantity_${monthName.replace(/\s+/g, '_')}`
    );
  };

  const handleExportCSV = () => {
    const headers = ['SL No', 'Plant', 'Month', 'Material Description', 'Unit', 'Total Month Inward', 'Total Month Consumption', 'Month-End Closing (30th/31st)'];
    const rows = monthlyData.map((s, idx) => [
      idx + 1,
      `"${selectedPlantName}"`,
      `"${monthName}"`,
      `"${s.material}"`,
      s.unit,
      s.totalInward,
      s.totalConsumption,
      s.closingStock
    ]);

    const csvContent = [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `CEMX_Monthly_Quantity_${monthName.replace(/\s+/g, '_')}.csv`;
    link.click();
  };

  return (
    <div className="space-y-6">
      
      {/* Header & Exports */}
      <div className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-[#0F6A3D] text-white flex items-center gap-1.5 shadow-sm">
              <CalendarCheck className="w-3.5 h-3.5" /> Monthly Summary
            </span>
            <span className="text-xs text-slate-500 font-medium font-mono">
              {monthName} • {selectedPlantName}
            </span>
          </div>
          <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight mt-1.5">
            Monthly Total Quantity
          </h1>
          <p className="text-xs sm:text-sm text-slate-600">
            Total month inward, total month consumption, and 30th/31st month-end closing stock.
          </p>
        </div>

        {/* 3 Export Options: Excel, PDF, CSV */}
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            onClick={handleExportExcel}
            className="px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold border border-slate-300 flex items-center gap-1.5 transition-all shadow-xs cursor-pointer"
            title="Export Monthly Excel (.xlsx)"
          >
            <FileSpreadsheet className="w-4 h-4 text-[#0F6A3D]" />
            Excel
          </button>

          <button
            onClick={handleExportPDF}
            className="px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold border border-slate-300 flex items-center gap-1.5 transition-all shadow-xs cursor-pointer"
            title="Export Monthly PDF Document"
          >
            <FileText className="w-4 h-4 text-rose-600" />
            PDF
          </button>

          <button
            onClick={handleExportCSV}
            className="px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold border border-slate-300 flex items-center gap-1.5 transition-all shadow-xs cursor-pointer"
            title="Export CSV"
          >
            <Download className="w-4 h-4 text-slate-600" />
            CSV
          </button>
        </div>
      </div>

      {/* Month, Year, and Plant Selectors */}
      <div className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 shadow-sm">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-end">
          
          {/* Month Selector */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5 flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5 text-[#0F6A3D]" /> Select Month
            </label>
            <select
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(Number(e.target.value))}
              className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-300 text-slate-900 text-xs font-bold focus:bg-white focus:border-[#0F6A3D] focus:ring-1 focus:ring-[#0F6A3D] focus:outline-none transition-all"
            >
              {months.map(m => (
                <option key={m.value} value={m.value}>{m.name}</option>
              ))}
            </select>
          </div>

          {/* Year Selector */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5 flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5 text-[#0F6A3D]" /> Select Year
            </label>
            <select
              value={selectedYear}
              onChange={(e) => setSelectedYear(Number(e.target.value))}
              className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-300 text-slate-900 text-xs font-bold focus:bg-white focus:border-[#0F6A3D] focus:ring-1 focus:ring-[#0F6A3D] focus:outline-none transition-all"
            >
              {[2024, 2025, 2026, 2027].map(y => (
                <option key={y} value={y}>{y}</option>
              ))}
            </select>
          </div>

          {/* Plant Selector */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5 flex items-center gap-1.5">
              <Building2 className="w-3.5 h-3.5 text-[#0F6A3D]" /> Filter by Plant
            </label>
            <select
              value={selectedPlantId}
              onChange={(e) => setSelectedPlantId(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-300 text-slate-900 text-xs font-bold focus:bg-white focus:border-[#0F6A3D] focus:ring-1 focus:ring-[#0F6A3D] focus:outline-none transition-all"
            >
              <option value="all">All 6 Batching Plants</option>
              {plants.map(p => (
                <option key={p.id} value={p.id}>{p.name}</option>
              ))}
            </select>
          </div>

        </div>
      </div>

      {/* The Monthly Total Quantity Table */}
      <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
        <div className="p-4 border-b border-slate-200 bg-slate-50 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Layers className="w-4 h-4 text-[#0F6A3D]" />
            <h3 className="text-sm font-black text-slate-900">
              {monthName} – Raw Material Monthly Report
            </h3>
          </div>
          <span className="text-xs text-slate-500 font-medium">
            Plant: <strong className="text-slate-900">{selectedPlantName}</strong>
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-slate-100/70 border-b border-slate-200 text-slate-700 text-[11px] font-bold uppercase tracking-wider">
                <th className="py-3.5 px-4 w-12">#</th>
                <th className="py-3.5 px-4">Material Description</th>
                <th className="py-3.5 px-3 text-center w-20">Unit</th>
                <th className="py-3.5 px-4 text-right text-emerald-800">Total Month Inward</th>
                <th className="py-3.5 px-4 text-right text-orange-800">Total Month Consumption</th>
                <th className="py-3.5 px-4 text-right font-black text-slate-900">30th / 31st Closing Stock</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {monthlyData.map((item, idx) => (
                <tr key={item.material} className="hover:bg-slate-50 transition-colors">
                  <td className="py-3.5 px-4 font-mono text-slate-400 text-[11px]">
                    0{idx + 1}
                  </td>
                  <td className="py-3.5 px-4 font-bold text-slate-900">
                    <div className="flex items-center gap-2.5">
                      <span 
                        className="w-2.5 h-2.5 rounded-full flex-shrink-0"
                        style={{ backgroundColor: MATERIAL_CONFIGS[item.material]?.color || '#0F6A3D' }}
                      />
                      <span>{item.material}</span>
                    </div>
                  </td>
                  <td className="py-3.5 px-3 text-center font-mono">
                    <span className="px-2 py-0.5 rounded bg-slate-100 border border-slate-200 text-[10px] font-bold text-slate-700">
                      {item.unit}
                    </span>
                  </td>
                  <td className="py-3.5 px-4 text-right font-mono font-bold text-emerald-700 text-sm">
                    +{item.totalInward.toLocaleString()}
                  </td>
                  <td className="py-3.5 px-4 text-right font-mono font-bold text-orange-700 text-sm">
                    -{item.totalConsumption.toLocaleString()}
                  </td>
                  <td className="py-3.5 px-4 text-right font-mono font-black text-slate-900 text-sm">
                    {item.closingStock.toLocaleString()} <span className="text-[10px] font-normal text-slate-500">{item.unit}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
};
