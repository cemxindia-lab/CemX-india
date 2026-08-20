import React, { useState, useEffect, useMemo } from 'react';
import { 
  Building2, 
  Calendar, 
  Save, 
  RotateCcw, 
  CheckCircle, 
  AlertCircle, 
  Calculator, 
  FileSpreadsheet, 
  Printer, 
  ArrowRight,
  TrendingDown,
  TrendingUp,
  Sparkles,
  Info,
  Layers,
  ChevronDown
} from 'lucide-react';
import { Plant, StockEntry, MaterialName } from '../types';
import { ALL_MATERIALS, MATERIAL_CONFIGS } from '../data/materialsData';
import { computeClosingStock } from '../lib/supabase';
import { exportToExcel } from '../lib/exportUtils';

interface PerPlantStockModuleProps {
  plants: Plant[];
  selectedPlantId: string;
  onSelectPlant: (plantId: string) => void;
  allStockEntries: StockEntry[];
  onSaveBatch: (entries: StockEntry[]) => Promise<void>;
  isSaving: boolean;
}

export const PerPlantStockModule: React.FC<PerPlantStockModuleProps> = ({
  plants,
  selectedPlantId,
  onSelectPlant,
  allStockEntries,
  onSaveBatch,
  isSaving
}) => {
  // Today's date string YYYY-MM-DD
  const todayStr = useMemo(() => new Date().toISOString().split('T')[0], []);
  
  // Date range filters
  const [fromDate, setFromDate] = useState<string>(todayStr);
  const [toDate, setToDate] = useState<string>(todayStr);
  const [targetEditDate, setTargetEditDate] = useState<string>(todayStr);

  // Local state for editing the stock table for the selected plant and date
  const [tableData, setTableData] = useState<Record<MaterialName, { opening: number | string; inward: number | string; consumption: number | string; closing: number }>>({
    'Admixture': { opening: 0, inward: 0, consumption: 0, closing: 0 },
    'Cement OPC 53': { opening: 0, inward: 0, consumption: 0, closing: 0 },
    'GGBS': { opening: 0, inward: 0, consumption: 0, closing: 0 },
    '10MM': { opening: 0, inward: 0, consumption: 0, closing: 0 },
    '20MM': { opening: 0, inward: 0, consumption: 0, closing: 0 },
    'CSS': { opening: 0, inward: 0, consumption: 0, closing: 0 },
    'Fly Ash': { opening: 0, inward: 0, consumption: 0, closing: 0 },
    'Alcofort Liquid': { opening: 0, inward: 0, consumption: 0, closing: 0 }
  });

  const [hasUnsavedChanges, setHasUnsavedChanges] = useState<boolean>(false);
  const [saveSuccessMessage, setSaveSuccessMessage] = useState<string | null>(null);

  // Active plant object
  const currentPlant = useMemo(() => {
    return plants.find(p => p.id === selectedPlantId) || plants[0];
  }, [plants, selectedPlantId]);

  // Load existing data when plant or edit date changes
  useEffect(() => {
    const newTableData: any = {};

    ALL_MATERIALS.forEach((mat) => {
      // Find matching entry for this plant, date, material
      const existing = allStockEntries.find(
        e => e.plant_id === selectedPlantId && e.date === targetEditDate && e.material === mat
      );

      if (existing) {
        newTableData[mat] = {
          opening: existing.opening,
          inward: existing.inward,
          consumption: existing.consumption,
          closing: existing.closing
        };
      } else {
        // Look for yesterday's closing stock as auto-opening
        const d = new Date(targetEditDate);
        d.setDate(d.getDate() - 1);
        const yestStr = d.toISOString().split('T')[0];
        const yestEntry = allStockEntries.find(
          e => e.plant_id === selectedPlantId && e.date === yestStr && e.material === mat
        );

        const defaultOpening = yestEntry ? yestEntry.closing : 0;
        const defaultInward = 0;
        const defaultConsumption = 0;
        newTableData[mat] = {
          opening: defaultOpening,
          inward: defaultInward,
          consumption: defaultConsumption,
          closing: computeClosingStock(defaultOpening, defaultInward, defaultConsumption)
        };
      }
    });

    setTableData(newTableData);
    setHasUnsavedChanges(false);
  }, [selectedPlantId, targetEditDate, allStockEntries]);

  // Handle cell edits with instant auto-calculation: Closing = Opening + Inward - Consumption
  const handleInputChange = (
    mat: MaterialName,
    field: 'opening' | 'inward' | 'consumption',
    rawValue: string
  ) => {
    // Clean input
    const val = rawValue === '' ? '' : parseFloat(rawValue) || 0;
    
    setTableData((prev) => {
      const current = prev[mat] || { opening: 0, inward: 0, consumption: 0, closing: 0 };
      const updatedRow = {
        ...current,
        [field]: val
      };

      // CRITICAL: Formula: Closing = Opening + Inward - Consumption
      const op = Number(updatedRow.opening) || 0;
      const inw = Number(updatedRow.inward) || 0;
      const con = Number(updatedRow.consumption) || 0;
      updatedRow.closing = computeClosingStock(op, inw, con);

      return {
        ...prev,
        [mat]: updatedRow
      };
    });

    setHasUnsavedChanges(true);
    setSaveSuccessMessage(null);
  };

  // Quick action: Pull yesterday's closing as today's opening
  const handlePullYesterdayClosing = () => {
    const d = new Date(targetEditDate);
    d.setDate(d.getDate() - 1);
    const yestStr = d.toISOString().split('T')[0];

    setTableData((prev) => {
      const next: any = { ...prev };
      ALL_MATERIALS.forEach((mat) => {
        const yestEntry = allStockEntries.find(
          e => e.plant_id === selectedPlantId && e.date === yestStr && e.material === mat
        );
        if (yestEntry) {
          const op = yestEntry.closing;
          const inw = Number(next[mat]?.inward) || 0;
          const con = Number(next[mat]?.consumption) || 0;
          next[mat] = {
            ...next[mat],
            opening: op,
            closing: computeClosingStock(op, inw, con)
          };
        }
      });
      return next;
    });
    setHasUnsavedChanges(true);
  };

  // Save all rows
  const handleSave = async () => {
    if (!currentPlant) return;

    const entriesToSave: StockEntry[] = ALL_MATERIALS.map((mat) => {
      const row = tableData[mat];
      const op = Number(row.opening) || 0;
      const inw = Number(row.inward) || 0;
      const con = Number(row.consumption) || 0;
      const closing = computeClosingStock(op, inw, con);

      return {
        id: `stock-${currentPlant.id}-${mat.toLowerCase().replace(/\s+/g, '-')}-${targetEditDate}`,
        plant_id: currentPlant.id,
        date: targetEditDate,
        material: mat,
        opening: op,
        inward: inw,
        consumption: con,
        closing: closing,
        unit: MATERIAL_CONFIGS[mat].unit,
        updated_at: new Date().toISOString()
      };
    });

    await onSaveBatch(entriesToSave);
    setHasUnsavedChanges(false);
    setSaveSuccessMessage(`Stock entries successfully committed to database for ${currentPlant.name} on ${targetEditDate}!`);
    setTimeout(() => setSaveSuccessMessage(null), 5000);
  };

  // Calculated totals for solid materials (MT)
  const solidTotals = useMemo(() => {
    let opSum = 0;
    let inwSum = 0;
    let conSum = 0;
    let cloSum = 0;

    ALL_MATERIALS.forEach((mat) => {
      if (MATERIAL_CONFIGS[mat].unit === 'MT') {
        const row = tableData[mat];
        if (row) {
          opSum += Number(row.opening) || 0;
          inwSum += Number(row.inward) || 0;
          conSum += Number(row.consumption) || 0;
          cloSum += Number(row.closing) || 0;
        }
      }
    });

    return {
      opening: Math.round(opSum * 10) / 10,
      inward: Math.round(inwSum * 10) / 10,
      consumption: Math.round(conSum * 10) / 10,
      closing: Math.round(cloSum * 10) / 10
    };
  }, [tableData]);

  // Export current plant's view
  const handleExportPlantExcel = () => {
    const currentPlantEntries = allStockEntries.filter(
      e => e.plant_id === selectedPlantId && e.date >= fromDate && e.date <= toDate
    );
    exportToExcel(
      currentPlantEntries,
      plants,
      `CEMX_${currentPlant?.name || 'Plant'}_Stock_Ledger`,
      `${currentPlant?.name || 'Plant'} Stock`
    );
  };

  return (
    <div className="space-y-6 pb-12">
      
      {/* Module Title & Top Controls */}
      <div className="glass-panel p-5 rounded-2xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-xl sm:text-2xl font-black text-white tracking-tight">
              Per Plant Stock Ledger
            </h2>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-[#0F6A3D] text-white">
              Formula: Closing = Opening + Inward - Consumption
            </span>
          </div>
          <p className="text-xs sm:text-sm text-white/60 mt-1">
            Real-time inline stock entry and automated mass balancing for CEMX RMC batching plants.
          </p>
        </div>

        {/* Action buttons */}
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            onClick={handleExportPlantExcel}
            className="px-3.5 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-bold text-white flex items-center gap-2 transition-all"
          >
            <FileSpreadsheet className="w-3.5 h-3.5 text-[#0F6A3D]" />
            <span>Export Plant Excel</span>
          </button>

          <button
            onClick={() => window.print()}
            className="px-3.5 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-bold text-white flex items-center gap-2 transition-all no-print"
          >
            <Printer className="w-3.5 h-3.5 text-white/70" />
            <span>Print Sheet</span>
          </button>

          <button
            id="stock-save-btn"
            onClick={handleSave}
            disabled={isSaving}
            className={`
              px-5 py-2 rounded-xl text-xs font-bold flex items-center gap-2 transition-all shadow-lg
              ${hasUnsavedChanges 
                ? 'bg-[#0F6A3D] hover:bg-[#12804A] text-white shadow-[#0F6A3D]/40 ring-2 ring-emerald-400/50' 
                : 'bg-white/10 hover:bg-white/20 text-white/90 border border-white/15'}
            `}
          >
            <Save className="w-4 h-4" />
            <span>{isSaving ? 'Saving to Database...' : hasUnsavedChanges ? 'Save Changes' : 'Save Stock Record'}</span>
          </button>
        </div>
      </div>

      {/* Success Notification Alert */}
      {saveSuccessMessage && (
        <div className="p-4 rounded-2xl bg-[#0F6A3D]/20 border border-[#0F6A3D]/60 flex items-center gap-3 text-white animate-in fade-in duration-200">
          <CheckCircle className="w-5 h-5 text-emerald-400 flex-shrink-0" />
          <span className="text-xs sm:text-sm font-semibold">{saveSuccessMessage}</span>
        </div>
      )}

      {/* Filter / Plant Selection Bar */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 glass-panel p-4.5 rounded-2xl">
        
        {/* Dropdown: Select Plant */}
        <div className="space-y-1.5">
          <label className="block text-xs font-bold uppercase tracking-wider text-white/60">
            Select Plant
          </label>
          <div className="relative">
            <select
              id="plant-select-dropdown"
              value={selectedPlantId}
              onChange={(e) => onSelectPlant(e.target.value)}
              className="w-full h-11 px-3.5 pr-10 rounded-xl glass-input text-sm font-bold text-white appearance-none cursor-pointer focus:ring-2 focus:ring-[#0F6A3D]"
            >
              {plants.map((plant) => (
                <option key={plant.id} value={plant.id} className="bg-[#161616] text-white py-2">
                  {plant.name} — {plant.code} ({plant.location.split(',')[0]})
                </option>
              ))}
            </select>
            <ChevronDown className="absolute right-3.5 top-3.5 w-4 h-4 text-white/50 pointer-events-none" />
          </div>
        </div>

        {/* Date Selector: Entry / Target Date */}
        <div className="space-y-1.5">
          <label className="block text-xs font-bold uppercase tracking-wider text-white/60">
            Stock Entry Date
          </label>
          <div className="relative">
            <input
              type="date"
              id="stock-entry-date"
              value={targetEditDate}
              onChange={(e) => setTargetEditDate(e.target.value)}
              className="w-full h-11 px-3.5 rounded-xl glass-input text-sm font-mono font-bold text-white focus:ring-2 focus:ring-[#0F6A3D]"
            />
          </div>
        </div>

        {/* Quick Autofill Tools */}
        <div className="space-y-1.5 flex flex-col justify-end">
          <button
            onClick={handlePullYesterdayClosing}
            className="w-full h-11 px-3.5 rounded-xl bg-white/5 hover:bg-[#0F6A3D]/20 border border-white/10 hover:border-[#0F6A3D]/50 text-xs font-bold text-white transition-all flex items-center justify-center gap-2"
            title="Automatically copies previous day's closing stock to today's opening stock"
          >
            <RotateCcw className="w-3.5 h-3.5 text-[#0F6A3D]" />
            <span>Carry Forward Yesterday's Closing</span>
          </button>
        </div>

      </div>

      {/* Editable Stock Table */}
      <div className="glass-panel rounded-2xl overflow-hidden shadow-2xl border border-white/10">
        
        {/* Table Header Bar */}
        <div className="p-4 sm:p-5 bg-black/40 border-b border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2.5">
              <span className="w-3 h-3 rounded-full bg-[#0F6A3D]" />
              <h3 className="text-base sm:text-lg font-bold text-white">
                {currentPlant?.name} Plant — Stock Register ({targetEditDate})
              </h3>
            </div>
            <p className="text-xs text-white/50 mt-0.5">
              Edit values in the columns below. Closing stock updates automatically in real-time.
            </p>
          </div>

          <div className="flex items-center gap-2">
            {hasUnsavedChanges && (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30 animate-pulse">
                <AlertCircle className="w-3.5 h-3.5" />
                Unsaved Edits
              </span>
            )}
          </div>
        </div>

        {/* Responsive Table Container */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[700px]">
            <thead>
              <tr className="bg-black/60 text-white/60 text-[11px] font-bold uppercase tracking-wider border-b border-white/10">
                <th className="py-3.5 px-4 w-12 text-center">#</th>
                <th className="py-3.5 px-4 min-w-[200px]">Material Description</th>
                <th className="py-3.5 px-4 w-24 text-center">Unit</th>
                <th className="py-3.5 px-4 w-40 text-right">Opening Stock</th>
                <th className="py-3.5 px-4 w-40 text-right">Inward</th>
                <th className="py-3.5 px-4 w-40 text-right">Consumption</th>
                <th className="py-3.5 px-4 w-44 text-right bg-[#0F6A3D]/10">Closing Stock</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-white/5 text-xs">
              {ALL_MATERIALS.map((mat, index) => {
                const config = MATERIAL_CONFIGS[mat];
                const row = tableData[mat] || { opening: 0, inward: 0, consumption: 0, closing: 0 };
                const isLiquid = config.unit === 'Ltr';
                const isNegative = Number(row.closing) < 0;

                return (
                  <tr 
                    key={mat}
                    className="hover:bg-white/[0.02] transition-colors"
                  >
                    {/* Index */}
                    <td className="py-3.5 px-4 text-center text-white/40 font-mono text-[11px]">
                      {index + 1}
                    </td>

                    {/* Material Name & Category */}
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-2.5">
                        <span 
                          className="w-2.5 h-2.5 rounded-full flex-shrink-0" 
                          style={{ backgroundColor: config.color }} 
                        />
                        <div>
                          <div className="font-bold text-white text-sm">{mat}</div>
                          <div className="text-[10px] text-white/40 font-medium">{config.category}</div>
                        </div>
                      </div>
                    </td>

                    {/* Unit */}
                    <td className="py-3.5 px-4 text-center">
                      <span className={`px-2 py-0.5 rounded-md text-[10px] font-mono font-bold ${
                        isLiquid ? 'bg-emerald-500/20 text-emerald-300' : 'bg-white/10 text-white/80'
                      }`}>
                        {config.unit}
                      </span>
                    </td>

                    {/* Opening (Editable Input) */}
                    <td className="py-2.5 px-4 text-right">
                      <input
                        type="number"
                        step={isLiquid ? '1' : '0.1'}
                        value={row.opening}
                        onChange={(e) => handleInputChange(mat, 'opening', e.target.value)}
                        placeholder="0.0"
                        className="w-full text-right h-9 px-2.5 rounded-lg glass-input text-white font-mono font-semibold text-xs focus:bg-white/10"
                      />
                    </td>

                    {/* Inward (Editable Input) */}
                    <td className="py-2.5 px-4 text-right">
                      <input
                        type="number"
                        step={isLiquid ? '1' : '0.1'}
                        value={row.inward}
                        onChange={(e) => handleInputChange(mat, 'inward', e.target.value)}
                        placeholder="0.0"
                        className="w-full text-right h-9 px-2.5 rounded-lg glass-input text-emerald-300 font-mono font-semibold text-xs focus:bg-white/10"
                      />
                    </td>

                    {/* Consumption (Editable Input) */}
                    <td className="py-2.5 px-4 text-right">
                      <input
                        type="number"
                        step={isLiquid ? '1' : '0.1'}
                        value={row.consumption}
                        onChange={(e) => handleInputChange(mat, 'consumption', e.target.value)}
                        placeholder="0.0"
                        className="w-full text-right h-9 px-2.5 rounded-lg glass-input text-rose-300 font-mono font-semibold text-xs focus:bg-white/10"
                      />
                    </td>

                    {/* Closing (Auto Calculated: Opening + Inward - Consumption) */}
                    <td className={`py-2.5 px-4 text-right bg-[#0F6A3D]/10 font-mono font-bold text-sm ${
                      isNegative ? 'text-rose-400' : 'text-white'
                    }`}>
                      <div className="flex items-center justify-end gap-1.5">
                        <span>{Number(row.closing).toLocaleString(undefined, { minimumFractionDigits: isLiquid ? 0 : 1, maximumFractionDigits: 2 })}</span>
                        <span className="text-[10px] text-white/40 font-normal">{config.unit}</span>
                      </div>
                      {isNegative && (
                        <div className="text-[10px] text-rose-400 font-normal font-sans">Negative stock</div>
                      )}
                    </td>

                  </tr>
                );
              })}
            </tbody>

            {/* Footer Summary / Totals Row */}
            <tfoot>
              <tr className="bg-[#161616] border-t-2 border-white/20 text-white font-bold text-xs">
                <td colSpan={3} className="py-4 px-4 uppercase tracking-wider text-white/70">
                  <div className="flex items-center gap-2">
                    <Calculator className="w-4 h-4 text-[#0F6A3D]" />
                    <span>Total Aggregate (Solid Materials - MT)</span>
                  </div>
                </td>
                <td className="py-4 px-4 text-right font-mono text-sm text-white">
                  {solidTotals.opening.toLocaleString()} MT
                </td>
                <td className="py-4 px-4 text-right font-mono text-sm text-emerald-400">
                  +{solidTotals.inward.toLocaleString()} MT
                </td>
                <td className="py-4 px-4 text-right font-mono text-sm text-rose-300">
                  -{solidTotals.consumption.toLocaleString()} MT
                </td>
                <td className="py-4 px-4 text-right font-mono text-base font-black text-white bg-[#0F6A3D]/25 border-l border-white/10">
                  {solidTotals.closing.toLocaleString()} MT
                </td>
              </tr>
            </tfoot>

          </table>
        </div>

      </div>

      {/* Calculation Formula Guide Card */}
      <div className="p-4 rounded-2xl bg-black/40 border border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-white/60">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-xl bg-[#0F6A3D]/20 text-[#0F6A3D] flex items-center justify-center font-bold">
            ∑
          </div>
          <div>
            <div className="text-white font-bold">RMC Mass Balance Equation</div>
            <div className="font-mono text-white/80">Closing Stock = Opening Stock + Inward Receipts − Batching Consumption</div>
          </div>
        </div>

        <div className="text-right text-[11px] text-white/50">
          Last Synced: <span className="font-mono text-white/70">{new Date().toLocaleTimeString()}</span>
        </div>
      </div>

    </div>
  );
};
