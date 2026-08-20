import React, { useState, useMemo, useCallback, useEffect } from 'react';
import { 
  FileSpreadsheet, 
  Calendar, 
  Building2, 
  Layers, 
  Plus, 
  Save, 
  FileText, 
  Download, 
  Trash2, 
  CheckCircle2, 
  Filter,
  Check,
  Lock,
  ShieldCheck,
  KeyRound,
  RefreshCw
} from 'lucide-react';
import { Plant, StockEntry, MaterialName, UserProfile } from '../types';
import { ALL_MATERIALS, MATERIAL_CONFIGS } from '../data/materialsData';
import { exportToExcel, exportToPDF, exportToCSV } from '../lib/exportUtils';
import { CemXLogo } from './CemXLogo';
import { getPreviousDayClosing, cascadeStockContinuity } from '../utils/stockContinuity';

interface StockReportModuleProps {
  plants: Plant[];
  stockEntries: StockEntry[];
  onSaveBatch: (entries: StockEntry[]) => Promise<void>;
  onDeleteEntry?: (id: string) => Promise<void>;
  isSaving: boolean;
  onRefreshData?: () => void;
  currentUser?: UserProfile | null;
  onOpenAuthModal?: () => void;
}

export const StockReportModule: React.FC<StockReportModuleProps> = ({
  plants,
  stockEntries,
  onSaveBatch,
  onDeleteEntry,
  isSaving,
  onRefreshData,
  currentUser,
  onOpenAuthModal
}) => {
  const isAdmin = currentUser?.role === 'Super Admin' || currentUser?.role === 'Admin';

  // Today's date
  const todayStr = useMemo(() => new Date().toISOString().split('T')[0], []);

  // 7 days ago date for default range
  const defaultFromStr = useMemo(() => {
    const d = new Date();
    d.setDate(d.getDate() - 7);
    return d.toISOString().split('T')[0];
  }, []);

  // Active Selected Plant Tab (Default to first plant)
  const [activePlantId, setActivePlantId] = useState<string>(plants[0]?.id || 'all');

  // Filters State
  const [fromDate, setFromDate] = useState<string>(defaultFromStr);
  const [toDate, setToDate] = useState<string>(todayStr);
  const [selectedDateMode, setSelectedDateMode] = useState<'range' | 'single'>('single');
  const [singleDate, setSingleDate] = useState<string>(todayStr);

  // Inline Draft Edits State: { [entryId]: { opening, inward, consumption } }
  const [draftEdits, setDraftEdits] = useState<Record<string, { opening: number; inward: number; consumption: number }>>({});
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // Helper to fetch previous day's closing stock for a specific plant, material, and date
  const getPreviousDayClosingStock = useCallback((
    plantId: string, 
    material: MaterialName, 
    targetDate: string
  ): { closing: number; sourceDate: string | null } => {
    return getPreviousDayClosing(stockEntries, plantId, material, targetDate);
  }, [stockEntries]);

  // New Entry Modal State
  const [showAddModal, setShowAddModal] = useState<boolean>(false);
  const [newEntryDate, setNewEntryDate] = useState<string>(todayStr);
  const [newEntryPlantId, setNewEntryPlantId] = useState<string>(plants[0]?.id || '');
  const [newEntryValues, setNewEntryValues] = useState<Record<string, { opening: number; inward: number; consumption: number; sourceDate: string | null }>>(() => {
    const initial: Record<string, { opening: number; inward: number; consumption: number; sourceDate: string | null }> = {};
    ALL_MATERIALS.forEach(mat => {
      initial[mat] = { opening: 0, inward: 0, consumption: 0, sourceDate: null };
    });
    return initial;
  });

  // Automatically update modal opening stock values whenever modal opens or plant/date changes
  const populateModalDefaults = useCallback((plantId: string, dateStr: string) => {
    const updated: Record<string, { opening: number; inward: number; consumption: number; sourceDate: string | null }> = {};
    ALL_MATERIALS.forEach(mat => {
      const prev = getPreviousDayClosingStock(plantId, mat, dateStr);
      updated[mat] = {
        opening: prev.closing,
        inward: 0,
        consumption: 0,
        sourceDate: prev.sourceDate
      };
    });
    setNewEntryValues(updated);
  }, [getPreviousDayClosingStock]);

  // Map for plant lookup
  const plantMap = useMemo(() => {
    return new Map(plants.map(p => [p.id, p]));
  }, [plants]);

  // Selected Plant Object
  const currentPlant = useMemo(() => {
    return plants.find(p => p.id === activePlantId);
  }, [plants, activePlantId]);

  // Open modal with fresh yesterday's closing stocks
  const handleOpenAddModal = (plantIdToUse?: string) => {
    const targetPlantId = plantIdToUse || (activePlantId === 'all' ? plants[0]?.id || '' : activePlantId);
    const targetDate = selectedDateMode === 'single' ? singleDate : todayStr;
    setNewEntryPlantId(targetPlantId);
    setNewEntryDate(targetDate);
    populateModalDefaults(targetPlantId, targetDate);
    setShowAddModal(true);
  };

  // Handle Cell Value Change (Only for Admin)
  const handleCellChange = (
    entryId: string, 
    entry: StockEntry, 
    field: 'opening' | 'inward' | 'consumption', 
    val: number
  ) => {
    if (!isAdmin) return;

    setDraftEdits(prev => {
      const currentDraft = prev[entryId] || {
        opening: entry.opening,
        inward: entry.inward,
        consumption: entry.consumption
      };

      return {
        ...prev,
        [entryId]: {
          ...currentDraft,
          [field]: Math.max(0, val)
        }
      };
    });
  };

  // Save all modified rows & cascade closing to next day's opening across all dates
  const handleSaveAll = async () => {
    if (!isAdmin) return;

    const modifiedList: StockEntry[] = [];

    // 1. Process all draft edits
    for (const [entryId, draft] of Object.entries(draftEdits) as [string, { opening: number; inward: number; consumption: number }][]) {
      const orig = stockEntries.find(e => e.id === entryId);
      if (orig && draft) {
        const op = Math.round(draft.opening * 10) / 10;
        const inw = Math.round(draft.inward * 10) / 10;
        const con = Math.round(draft.consumption * 10) / 10;
        const clo = Math.round((op + inw - con) * 10) / 10;

        const updatedEntry: StockEntry = {
          ...orig,
          opening: op,
          inward: inw,
          consumption: con,
          closing: clo,
          updated_at: new Date().toISOString()
        };
        modifiedList.push(updatedEntry);
      }
    }

    if (modifiedList.length === 0) return;

    // 2. Cascade across the entire dataset
    const { updatedEntries } = cascadeStockContinuity(stockEntries, modifiedList);

    await onSaveBatch(updatedEntries);
    setDraftEdits({});
    setSuccessMsg(`Successfully saved and automatically updated consecutive day opening balances across all plants.`);
    setTimeout(() => setSuccessMsg(null), 3500);
  };

  // Re-sync all historical dates so Today Opening is strictly Yesterday Closing across all plants
  const handleResyncAllContinuity = async () => {
    if (!isAdmin) return;

    const { updatedEntries, changedCount } = cascadeStockContinuity(stockEntries);

    if (changedCount > 0) {
      await onSaveBatch(updatedEntries);
      setSuccessMsg(`Continuity synced! Auto-corrected ${changedCount} stock records across plants so today's opening matches yesterday's closing.`);
      setTimeout(() => setSuccessMsg(null), 4000);
    } else {
      setSuccessMsg(`All plant stock entries already perfectly follow the rule: Today Opening = Yesterday Closing.`);
      setTimeout(() => setSuccessMsg(null), 3000);
    }
  };

  // Submit Add New Entries for all 8 materials for the plant on selected date
  const handleAddBatchEntries = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAdmin) return;

    const targetPlantId = newEntryPlantId || activePlantId || plants[0]?.id;
    const entriesToCreate: StockEntry[] = [];

    ALL_MATERIALS.forEach(mat => {
      const vals = newEntryValues[mat] || { opening: 0, inward: 0, consumption: 0 };
      const op = Math.round(vals.opening * 10) / 10;
      const inw = Math.round(vals.inward * 10) / 10;
      const con = Math.round(vals.consumption * 10) / 10;
      const clo = Math.round((op + inw - con) * 10) / 10;

      entriesToCreate.push({
        id: `stock-${targetPlantId}-${mat.toLowerCase().replace(/[^a-z0-9]/g, '-')}-${newEntryDate}-${Date.now()}`,
        plant_id: targetPlantId,
        material: mat,
        date: newEntryDate,
        opening: op,
        inward: inw,
        consumption: con,
        closing: clo,
        unit: MATERIAL_CONFIGS[mat]?.unit || 'MT',
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      });
    });

    // Cascade to ensure any subsequent days after newEntryDate receive this day's closing stock as their opening stock
    const { updatedEntries } = cascadeStockContinuity(stockEntries, entriesToCreate);

    await onSaveBatch(updatedEntries);
    setShowAddModal(false);
    setSuccessMsg(`Added daily 8-material stock report for ${plantMap.get(targetPlantId)?.name || 'Plant'} on ${newEntryDate}. Today's closing stock will automatically reflect as next day's opening stock!`);
    setTimeout(() => setSuccessMsg(null), 4000);
  };

  // Filter entries for a specific plant
  const getEntriesForPlant = (plantId: string) => {
    return stockEntries.filter(entry => {
      if (entry.plant_id !== plantId) return false;

      if (selectedDateMode === 'single') {
        if (entry.date !== singleDate) return false;
      } else {
        if (fromDate && entry.date < fromDate) return false;
        if (toDate && entry.date > toDate) return false;
      }

      return true;
    }).sort((a, b) => {
      if (b.date !== a.date) return b.date.localeCompare(a.date);
      const idxA = ALL_MATERIALS.indexOf(a.material);
      const idxB = ALL_MATERIALS.indexOf(b.material);
      return idxA - idxB;
    });
  };

  // Export handlers
  const handleExportExcel = (plantId?: string) => {
    const targetPlant = plantId ? plants.find(p => p.id === plantId) : currentPlant;
    let dataToExport: StockEntry[] = [];

    if (targetPlant) {
      dataToExport = getEntriesForPlant(targetPlant.id);
      exportToExcel(
        dataToExport, 
        plants, 
        `CEMX_${targetPlant.name.replace(/\s+/g, '_')}_Stock_Report`,
        targetPlant.name
      );
    } else {
      dataToExport = stockEntries.filter(entry => {
        if (selectedDateMode === 'single') return entry.date === singleDate;
        return (!fromDate || entry.date >= fromDate) && (!toDate || entry.date <= toDate);
      });
      exportToExcel(dataToExport, plants, 'CEMX_INDIA_All_Plants_Stock_Report', 'All Plants');
    }
  };

  const handleExportPDF = (plantId?: string) => {
    const targetPlant = plantId ? plants.find(p => p.id === plantId) : currentPlant;
    let dataToExport: StockEntry[] = [];

    if (targetPlant) {
      dataToExport = getEntriesForPlant(targetPlant.id);
      exportToPDF(
        dataToExport, 
        plants, 
        `CEMX_${targetPlant.name.replace(/\s+/g, '_')}_Stock_Report`,
        `${targetPlant.name} – Raw Material Stock Ledger`
      );
    } else {
      dataToExport = stockEntries.filter(entry => {
        if (selectedDateMode === 'single') return entry.date === singleDate;
        return (!fromDate || entry.date >= fromDate) && (!toDate || entry.date <= toDate);
      });
      exportToPDF(dataToExport, plants, 'CEMX_INDIA_Stock_Report', 'All Plants Stock Report');
    }
  };

  const handleExportCSV = (plantId?: string) => {
    const targetPlant = plantId ? plants.find(p => p.id === plantId) : currentPlant;
    let dataToExport: StockEntry[] = [];

    if (targetPlant) {
      dataToExport = getEntriesForPlant(targetPlant.id);
      exportToCSV(dataToExport, plants, `CEMX_${targetPlant.name.replace(/\s+/g, '_')}_Stock`);
    } else {
      dataToExport = stockEntries.filter(entry => {
        if (selectedDateMode === 'single') return entry.date === singleDate;
        return (!fromDate || entry.date >= fromDate) && (!toDate || entry.date <= toDate);
      });
      exportToCSV(dataToExport, plants, 'CEMX_INDIA_Stock');
    }
  };

  // Helper to render the 8 materials table for a specific plant
  const renderPlantStockTable = (plant: Plant) => {
    const entries = getEntriesForPlant(plant.id);

    return (
      <div key={plant.id} className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden mb-6">
        
        {/* Plant Table Header */}
        <div className="p-4 sm:p-5 border-b border-slate-200 bg-slate-50 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-[#0F6A3D] text-white flex items-center justify-center font-bold text-sm shadow-sm">
              <Building2 className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-base font-black text-slate-900 tracking-tight">
                {plant.name}
              </h3>
              <p className="text-xs text-slate-500 font-medium">
                8 Materials Stock Ledger ({selectedDateMode === 'single' ? `Date: ${singleDate}` : `${fromDate} to ${toDate}`})
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => handleExportExcel(plant.id)}
              className="px-3 py-1.5 rounded-xl bg-white hover:bg-slate-100 text-slate-800 text-xs font-bold border border-slate-300 flex items-center gap-1.5 shadow-2xs transition-all cursor-pointer"
              title="Export Plant Excel"
            >
              <FileSpreadsheet className="w-3.5 h-3.5 text-[#0F6A3D]" />
              Excel
            </button>
            <button
              onClick={() => handleExportPDF(plant.id)}
              className="px-3 py-1.5 rounded-xl bg-white hover:bg-slate-100 text-slate-800 text-xs font-bold border border-slate-300 flex items-center gap-1.5 shadow-2xs transition-all cursor-pointer"
              title="Export Plant PDF"
            >
              <FileText className="w-3.5 h-3.5 text-rose-600" />
              PDF
            </button>
            <button
              onClick={() => handleExportCSV(plant.id)}
              className="px-3 py-1.5 rounded-xl bg-white hover:bg-slate-100 text-slate-800 text-xs font-bold border border-slate-300 flex items-center gap-1.5 shadow-2xs transition-all cursor-pointer"
              title="Export Plant CSV"
            >
              <Download className="w-3.5 h-3.5 text-slate-600" />
              CSV
            </button>
          </div>
        </div>

        {/* Table Content */}
        {entries.length === 0 ? (
          <div className="p-8 text-center bg-white">
            <Layers className="w-10 h-10 text-slate-300 mx-auto mb-2" />
            <h4 className="text-sm font-bold text-slate-700">No stock entries found for {plant.name}</h4>
            <p className="text-xs text-slate-500 mt-1 mb-4">
              {isAdmin 
                ? `Click "Add Daily Stock Entry" above to log the 8 materials for this plant.`
                : `Log in as Super Admin (Shreesha) to add or edit stock data.`}
            </p>
            {isAdmin ? (
              <button
                onClick={() => {
                  setNewEntryPlantId(plant.id);
                  setNewEntryDate(selectedDateMode === 'single' ? singleDate : todayStr);
                  setShowAddModal(true);
                }}
                className="px-4 py-2 rounded-xl bg-[#0F6A3D] text-white text-xs font-bold shadow-sm cursor-pointer hover:bg-[#0D5C34] transition-all"
              >
                + Add Stock Entry for {plant.name}
              </button>
            ) : (
              <button
                onClick={onOpenAuthModal}
                className="px-4 py-2 rounded-xl bg-[#0F6A3D] text-white text-xs font-bold shadow-sm cursor-pointer hover:bg-[#0D5C34] transition-all inline-flex items-center gap-1.5"
              >
                <KeyRound className="w-3.5 h-3.5" /> Sign in as Admin to Add Data
              </button>
            )}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-slate-100/70 border-b border-slate-200 text-slate-700 text-[11px] font-bold uppercase tracking-wider">
                  <th className="py-3 px-4 w-28">Date</th>
                  <th className="py-3 px-4">Material Description (8 Types)</th>
                  <th className="py-3 px-3 text-center w-16">Unit</th>
                  <th className="py-3 px-4 text-right w-32">Opening</th>
                  <th className="py-3 px-4 text-right text-emerald-800 w-32">Inward</th>
                  <th className="py-3 px-4 text-right text-orange-800 w-32">Consumption</th>
                  <th className="py-3 px-4 text-right font-black text-slate-900 w-36">Closing Stock</th>
                  {isAdmin && <th className="py-3 px-3 text-center w-14">Action</th>}
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {entries.map((entry) => {
                  const draft = draftEdits[entry.id];
                  const currentOpening = draft !== undefined ? draft.opening : entry.opening;
                  const currentInward = draft !== undefined ? draft.inward : entry.inward;
                  const currentConsumption = draft !== undefined ? draft.consumption : entry.consumption;
                  const computedClosing = Math.round((currentOpening + currentInward - currentConsumption) * 10) / 10;
                  const isModified = draft !== undefined;

                  return (
                    <tr 
                      key={entry.id}
                      className={`hover:bg-slate-50 transition-colors ${
                        isModified ? 'bg-amber-50/40' : ''
                      }`}
                    >
                      {/* Date */}
                      <td className="py-3 px-4 font-mono text-slate-600 font-bold whitespace-nowrap">
                        {entry.date}
                      </td>

                      {/* Material Name */}
                      <td className="py-3 px-4 font-bold text-slate-900">
                        <div className="flex items-center gap-2">
                          <span 
                            className="w-2.5 h-2.5 rounded-full flex-shrink-0"
                            style={{ backgroundColor: MATERIAL_CONFIGS[entry.material]?.color || '#0F6A3D' }}
                          />
                          <span>{entry.material}</span>
                        </div>
                      </td>

                      {/* Unit */}
                      <td className="py-3 px-3 text-center font-mono">
                        <span className="px-2 py-0.5 rounded bg-slate-100 border border-slate-200 text-[10px] font-bold text-slate-700">
                          {entry.unit || 'MT'}
                        </span>
                      </td>

                      {/* Opening (Editable for Admin only) */}
                      <td className="py-2 px-2 text-right">
                        {isAdmin ? (
                          <input
                            type="number"
                            step="any"
                            min="0"
                            value={currentOpening}
                            onChange={(e) => handleCellChange(entry.id, entry, 'opening', parseFloat(e.target.value) || 0)}
                            className="w-full max-w-[110px] px-2 py-1.5 text-right font-mono font-bold text-slate-900 bg-white border border-slate-300 rounded-lg focus:border-[#0F6A3D] focus:outline-none text-xs"
                          />
                        ) : (
                          <span className="font-mono font-bold text-slate-900 px-2 py-1 inline-block">
                            {currentOpening.toLocaleString()}
                          </span>
                        )}
                      </td>

                      {/* Inward (Editable for Admin only) */}
                      <td className="py-2 px-2 text-right">
                        {isAdmin ? (
                          <input
                            type="number"
                            step="any"
                            min="0"
                            value={currentInward}
                            onChange={(e) => handleCellChange(entry.id, entry, 'inward', parseFloat(e.target.value) || 0)}
                            className="w-full max-w-[110px] px-2 py-1.5 text-right font-mono font-bold text-emerald-700 bg-white border border-slate-300 rounded-lg focus:border-[#0F6A3D] focus:outline-none text-xs"
                          />
                        ) : (
                          <span className="font-mono font-bold text-emerald-700 px-2 py-1 inline-block">
                            +{currentInward.toLocaleString()}
                          </span>
                        )}
                      </td>

                      {/* Consumption (Editable for Admin only) */}
                      <td className="py-2 px-2 text-right">
                        {isAdmin ? (
                          <input
                            type="number"
                            step="any"
                            min="0"
                            value={currentConsumption}
                            onChange={(e) => handleCellChange(entry.id, entry, 'consumption', parseFloat(e.target.value) || 0)}
                            className="w-full max-w-[110px] px-2 py-1.5 text-right font-mono font-bold text-orange-700 bg-white border border-slate-300 rounded-lg focus:border-[#0F6A3D] focus:outline-none text-xs"
                          />
                        ) : (
                          <span className="font-mono font-bold text-orange-700 px-2 py-1 inline-block">
                            -{currentConsumption.toLocaleString()}
                          </span>
                        )}
                      </td>

                      {/* Closing (Auto-Calculated) */}
                      <td className="py-3 px-4 text-right font-mono font-black text-sm text-slate-900 whitespace-nowrap">
                        {computedClosing.toLocaleString()} <span className="text-[10px] font-normal text-slate-500">{entry.unit || 'MT'}</span>
                      </td>

                      {/* Action (Admin Only) */}
                      {isAdmin && (
                        <td className="py-3 px-3 text-center">
                          {onDeleteEntry && (
                            <button
                              onClick={() => {
                                if (confirm(`Delete record for ${entry.material} on ${entry.date}?`)) {
                                onDeleteEntry(entry.id);
                              }
                            }}
                            className="p-1 rounded text-slate-400 hover:text-rose-600 hover:bg-rose-50 cursor-pointer transition-colors"
                            title="Delete Row"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </td>
                    )}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      </div>
    );
  };

  return (
    <div className="space-y-6">
      
      {/* 1. Header Banner & Quick Actions */}
      <div className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-[#0F6A3D] text-white flex items-center gap-1.5 shadow-sm">
              <Layers className="w-3.5 h-3.5" /> Stock Report
            </span>
            <span className={`text-xs font-bold px-2 py-0.5 rounded-md ${isAdmin ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'}`}>
              {isAdmin ? '🛡️ Admin Data Access' : '🔒 Read-Only (Admin Login Required to Add/Edit)'}
            </span>
            <span className="text-xs font-bold px-2.5 py-0.5 rounded-md bg-emerald-50 text-[#0F6A3D] border border-emerald-200 flex items-center gap-1">
              ✓ Today Opening = Yesterday Closing
            </span>
          </div>
          <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight mt-1.5">
            Plant-Wise Raw Material Stock Report
          </h1>
          <p className="text-xs sm:text-sm text-slate-600">
            Admixture, Cement OPC 53, GGBS, 10MM, 20MM, CSS, Fly Ash, and Alcofort Liquid reports for each plant.
          </p>
        </div>

        {/* Global Action Buttons */}
        <div className="flex flex-wrap items-center gap-2.5">
          {/* Admin Save All Changes Button */}
          {isAdmin && Object.keys(draftEdits).length > 0 && (
            <button
              onClick={handleSaveAll}
              disabled={isSaving}
              className="px-4 py-2.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold flex items-center gap-1.5 shadow-sm transition-all cursor-pointer animate-pulse"
            >
              <Save className="w-4 h-4" />
              Save & Sync {Object.keys(draftEdits).length} Changes
            </button>
          )}

          {/* Admin Auto-Sync Continuity Button */}
          {isAdmin && (
            <button
              onClick={handleResyncAllContinuity}
              disabled={isSaving}
              className="px-3.5 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold flex items-center gap-1.5 border border-slate-300 transition-all cursor-pointer"
              title="Ensure all historical dates strictly have Today Opening = Yesterday Closing"
            >
              <RefreshCw className="w-3.5 h-3.5 text-[#0F6A3D]" />
              Verify Continuity
            </button>
          )}

          {/* Admin Add Daily Stock Entry Button */}
          {isAdmin ? (
            <button
              onClick={() => handleOpenAddModal()}
              className="px-4 py-2.5 rounded-xl bg-[#0F6A3D] hover:bg-[#0D5C34] text-white text-xs font-bold flex items-center gap-1.5 shadow-sm transition-all cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              Add Daily Stock Entry
            </button>
          ) : (
            <button
              onClick={onOpenAuthModal}
              className="px-4 py-2.5 rounded-xl bg-[#0F6A3D] hover:bg-[#0D5C34] text-white text-xs font-bold flex items-center gap-1.5 shadow-sm transition-all cursor-pointer"
            >
              <KeyRound className="w-4 h-4" />
              Admin Login (Enable Editing)
            </button>
          )}
        </div>
      </div>

      {/* Success Alert Message */}
      {successMsg && (
        <div className="p-3.5 bg-emerald-50 border border-emerald-300 rounded-xl text-[#0F6A3D] text-xs font-bold flex items-center gap-2 shadow-xs">
          <CheckCircle2 className="w-4 h-4 text-[#0F6A3D]" />
          {successMsg}
        </div>
      )}

      {/* Read-Only Notice for Non-Admins */}
      {!isAdmin && (
        <div className="p-3.5 bg-amber-50 border border-amber-200 rounded-xl text-amber-800 text-xs font-bold flex flex-col sm:flex-row sm:items-center justify-between gap-2 shadow-xs">
          <div className="flex items-center gap-2">
            <Lock className="w-4 h-4 text-amber-600 flex-shrink-0" />
            <span>Adding and editing stock records is restricted to Admins. Sign in with Super Admin (Shreesha / Shreesha123) for full data editing access.</span>
          </div>
          <button
            onClick={onOpenAuthModal}
            className="text-xs text-[#0F6A3D] underline hover:text-[#0D5C34] cursor-pointer whitespace-nowrap font-black"
          >
            Sign in as Admin
          </button>
        </div>
      )}

      {/* 2. Plant Tabs (Each Plant Separately) */}
      <div className="bg-white border border-slate-200 rounded-2xl p-3 sm:p-4 shadow-sm">
        <div className="flex items-center justify-between mb-2.5 px-1">
          <span className="text-xs font-black uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
            <Building2 className="w-3.5 h-3.5 text-[#0F6A3D]" /> Select Batching Plant
          </span>
          <span className="text-[11px] text-slate-500 font-medium">
            Viewing reports plant by plant
          </span>
        </div>

        <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
          {plants.map((plant) => {
            const isSelected = activePlantId === plant.id;
            return (
              <button
                key={plant.id}
                onClick={() => setActivePlantId(plant.id)}
                className={`px-4 py-2.5 rounded-xl text-xs font-black tracking-tight whitespace-nowrap transition-all cursor-pointer flex items-center gap-2 ${
                  isSelected
                    ? 'bg-[#0F6A3D] text-white shadow-sm'
                    : 'bg-slate-50 hover:bg-slate-100 text-slate-700 border border-slate-200'
                }`}
              >
                <Building2 className={`w-3.5 h-3.5 ${isSelected ? 'text-white' : 'text-[#0F6A3D]'}`} />
                <span>{plant.name}</span>
              </button>
            );
          })}

          <button
            onClick={() => setActivePlantId('all')}
            className={`px-4 py-2.5 rounded-xl text-xs font-black tracking-tight whitespace-nowrap transition-all cursor-pointer flex items-center gap-2 ${
              activePlantId === 'all'
                ? 'bg-[#0F6A3D] text-white shadow-sm'
                : 'bg-slate-50 hover:bg-slate-100 text-slate-700 border border-slate-200'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>All Plants (Individual Reports)</span>
          </button>
        </div>
      </div>

      {/* 3. Day-Wise Date Filter Bar */}
      <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          
          <div className="flex items-center gap-3">
            <span className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
              <Calendar className="w-4 h-4 text-[#0F6A3D]" /> Filter by Date:
            </span>
            <div className="flex items-center bg-slate-100 p-1 rounded-xl border border-slate-200 text-xs">
              <button
                onClick={() => setSelectedDateMode('single')}
                className={`px-3 py-1 rounded-lg font-bold transition-all cursor-pointer ${
                  selectedDateMode === 'single'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Single Day
              </button>
              <button
                onClick={() => setSelectedDateMode('range')}
                className={`px-3 py-1 rounded-lg font-bold transition-all cursor-pointer ${
                  selectedDateMode === 'range'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Date Range
              </button>
            </div>
          </div>

          {/* Date Picker Controls */}
          {selectedDateMode === 'single' ? (
            <div className="flex items-center gap-2">
              <label className="text-xs font-bold text-slate-600">Select Date:</label>
              <input
                type="date"
                value={singleDate}
                onChange={(e) => setSingleDate(e.target.value)}
                className="px-3 py-1.5 rounded-xl bg-slate-50 border border-slate-300 text-slate-900 text-xs font-bold focus:bg-white focus:border-[#0F6A3D] focus:outline-none"
              />
            </div>
          ) : (
            <div className="flex items-center gap-2 flex-wrap">
              <div className="flex items-center gap-1.5">
                <label className="text-xs font-bold text-slate-600">From:</label>
                <input
                  type="date"
                  value={fromDate}
                  onChange={(e) => setFromDate(e.target.value)}
                  className="px-2.5 py-1.5 rounded-xl bg-slate-50 border border-slate-300 text-slate-900 text-xs font-bold focus:bg-white focus:border-[#0F6A3D] focus:outline-none"
                />
              </div>
              <div className="flex items-center gap-1.5">
                <label className="text-xs font-bold text-slate-600">To:</label>
                <input
                  type="date"
                  value={toDate}
                  onChange={(e) => setToDate(e.target.value)}
                  className="px-2.5 py-1.5 rounded-xl bg-slate-50 border border-slate-300 text-slate-900 text-xs font-bold focus:bg-white focus:border-[#0F6A3D] focus:outline-none"
                />
              </div>
            </div>
          )}

        </div>
      </div>

      {/* 4. The Plant Stock Tables (Separated by Plant) */}
      <div>
        {activePlantId === 'all' ? (
          plants.map(plant => renderPlantStockTable(plant))
        ) : (
          currentPlant ? renderPlantStockTable(currentPlant) : null
        )}
      </div>

      {/* 5. Modal: Add Daily Stock Entry for 8 Materials (Admin Only) */}
      {isAdmin && showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-150">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-2xl w-full p-6 max-h-[90vh] overflow-y-auto">
            
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-emerald-100 text-[#0F6A3D] flex items-center justify-center font-bold">
                  <Plus className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-base font-black text-slate-900">
                    Add Daily Stock Entry
                  </h3>
                  <p className="text-xs text-slate-500">Log stock for the 8 raw materials (Admin Access)</p>
                </div>
              </div>
              <button
                onClick={() => setShowAddModal(false)}
                className="text-slate-400 hover:text-slate-700 text-lg font-bold p-1 cursor-pointer"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleAddBatchEntries} className="space-y-4 mt-4 text-xs">
              
              {/* Plant & Date Selectors */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 bg-slate-50 p-3 rounded-xl border border-slate-200">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Batching Plant</label>
                  <select
                    value={newEntryPlantId}
                    onChange={(e) => {
                      const pId = e.target.value;
                      setNewEntryPlantId(pId);
                      populateModalDefaults(pId, newEntryDate);
                    }}
                    className="w-full px-3 py-2 rounded-xl bg-white border border-slate-300 text-slate-900 text-xs font-bold focus:border-[#0F6A3D] focus:outline-none"
                  >
                    {plants.map(p => (
                      <option key={p.id} value={p.id}>{p.name}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">Stock Date</label>
                  <input
                    type="date"
                    required
                    value={newEntryDate}
                    onChange={(e) => {
                      const dVal = e.target.value;
                      setNewEntryDate(dVal);
                      populateModalDefaults(newEntryPlantId, dVal);
                    }}
                    className="w-full px-3 py-2 rounded-xl bg-white border border-slate-300 text-slate-900 text-xs font-bold focus:border-[#0F6A3D] focus:outline-none"
                  />
                </div>
              </div>

              {/* Continuity Notification Banner */}
              <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-[#0F6A3D] text-[11px] font-bold flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 flex-shrink-0" />
                  <span>Opening Stock for each material is auto-loaded from the preceding day's closing stock.</span>
                </div>
                <button
                  type="button"
                  onClick={() => populateModalDefaults(newEntryPlantId, newEntryDate)}
                  className="px-2 py-0.5 rounded bg-white hover:bg-emerald-100 border border-emerald-300 text-[#0F6A3D] text-[10px] font-bold cursor-pointer whitespace-nowrap"
                  title="Reload from previous day"
                >
                  Reload Previous Closing
                </button>
              </div>

              {/* 8 Materials Entry Inputs */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <h4 className="font-bold text-slate-800">8 Raw Materials Stock Values</h4>
                  <span className="text-[11px] text-slate-500 font-medium">Closing = Opening + Inward - Consumption</span>
                </div>

                <div className="border border-slate-200 rounded-xl overflow-hidden divide-y divide-slate-100">
                  <div className="bg-slate-100/70 p-2 text-[11px] font-bold text-slate-700 grid grid-cols-12 gap-2">
                    <span className="col-span-3">Material</span>
                    <span className="col-span-1 text-center">Unit</span>
                    <span className="col-span-3 text-right">Opening (Prev. Closing)</span>
                    <span className="col-span-2 text-right">Inward</span>
                    <span className="col-span-2 text-right">Consumption</span>
                    <span className="col-span-1 text-right font-black">Closing</span>
                  </div>

                  {ALL_MATERIALS.map(mat => {
                    const currentVals = newEntryValues[mat] || { opening: 0, inward: 0, consumption: 0, sourceDate: null };
                    const liveClosing = Math.round((currentVals.opening + currentVals.inward - currentVals.consumption) * 10) / 10;
                    
                    return (
                      <div key={mat} className="p-2 grid grid-cols-12 gap-2 items-center hover:bg-slate-50">
                        <div className="col-span-3">
                          <span className="font-bold text-slate-900 truncate block">
                            {mat}
                          </span>
                          {currentVals.sourceDate && (
                            <span className="text-[9px] text-slate-400 font-mono block">
                              From {currentVals.sourceDate}
                            </span>
                          )}
                        </div>

                        <span className="col-span-1 text-center font-mono text-[10px] text-slate-500 font-bold">
                          {MATERIAL_CONFIGS[mat]?.unit || 'MT'}
                        </span>

                        <div className="col-span-3">
                          <input
                            type="number"
                            step="any"
                            min="0"
                            value={currentVals.opening}
                            onChange={(e) => {
                              const val = parseFloat(e.target.value) || 0;
                              setNewEntryValues(prev => ({
                                ...prev,
                                [mat]: { ...prev[mat], opening: val }
                              }));
                            }}
                            className="w-full px-2 py-1 text-right font-mono text-xs font-bold border border-slate-300 rounded-lg bg-emerald-50/40 focus:bg-white focus:border-[#0F6A3D] focus:outline-none"
                            title="Auto-filled from yesterday's closing stock"
                          />
                        </div>

                        <div className="col-span-2">
                          <input
                            type="number"
                            step="any"
                            min="0"
                            value={currentVals.inward}
                            onChange={(e) => {
                              const val = parseFloat(e.target.value) || 0;
                              setNewEntryValues(prev => ({
                                ...prev,
                                [mat]: { ...prev[mat], inward: val }
                              }));
                            }}
                            className="w-full px-2 py-1 text-right font-mono text-xs font-bold text-emerald-800 border border-slate-300 rounded-lg focus:border-[#0F6A3D] focus:outline-none"
                            placeholder="0"
                          />
                        </div>

                        <div className="col-span-2">
                          <input
                            type="number"
                            step="any"
                            min="0"
                            value={currentVals.consumption}
                            onChange={(e) => {
                              const val = parseFloat(e.target.value) || 0;
                              setNewEntryValues(prev => ({
                                ...prev,
                                [mat]: { ...prev[mat], consumption: val }
                              }));
                            }}
                            className="w-full px-2 py-1 text-right font-mono text-xs font-bold text-orange-800 border border-slate-300 rounded-lg focus:border-[#0F6A3D] focus:outline-none"
                            placeholder="0"
                          />
                        </div>

                        <div className="col-span-1 text-right font-mono font-black text-xs text-slate-900">
                          {liveClosing.toLocaleString()}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Form Buttons */}
              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 rounded-xl text-slate-600 hover:bg-slate-100 font-bold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-[#0F6A3D] hover:bg-[#0D5C34] text-white font-bold shadow-sm cursor-pointer"
                >
                  Save Daily Stock Entry
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

    </div>
  );
};
