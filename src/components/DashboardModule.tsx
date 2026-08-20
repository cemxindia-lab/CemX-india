import React, { useMemo } from 'react';
import { 
  Building2, 
  ArrowUpRight, 
  ArrowDownRight, 
  TrendingUp, 
  Layers, 
  PackagePlus, 
  Flame, 
  CheckCircle2, 
  AlertTriangle,
  RefreshCw,
  Eye,
  FileSpreadsheet,
  Plus
} from 'lucide-react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  Tooltip, 
  ResponsiveContainer, 
  PieChart, 
  Pie, 
  Cell, 
  Legend, 
  CartesianGrid 
} from 'recharts';
import { Plant, StockEntry, MaterialName } from '../types';
import { ALL_MATERIALS, MATERIAL_CONFIGS } from '../data/materialsData';
import { exportToExcel } from '../lib/exportUtils';

interface DashboardModuleProps {
  plants: Plant[];
  stockEntries: StockEntry[];
  onSelectPlantForEdit: (plantId: string) => void;
  onNavigateToModule: (module: 'per-plant' | 'plant-mgmt' | 'reports') => void;
  onRefreshData: () => void;
  isLoading: boolean;
}

export const DashboardModule: React.FC<DashboardModuleProps> = ({
  plants,
  stockEntries,
  onSelectPlantForEdit,
  onNavigateToModule,
  onRefreshData,
  isLoading
}) => {
  // Aggregate KPIs
  const kpiData = useMemo(() => {
    const totalPlants = plants.length;
    const activePlants = plants.filter(p => p.status === 'active').length;

    // Filter today or most recent date entries
    const dates = Array.from(new Set(stockEntries.map(e => e.date))).sort().reverse();
    const latestDate = dates[0] || new Date().toISOString().split('T')[0];
    const latestEntries = stockEntries.filter(e => e.date === latestDate);

    // Sum MT-based materials for meaningful weight metrics (exclude Ltr or separate)
    const solidEntries = latestEntries.filter(e => e.unit !== 'Ltr');
    const liquidEntries = latestEntries.filter(e => e.unit === 'Ltr');

    const totalOpening = solidEntries.reduce((sum, e) => sum + (Number(e.opening) || 0), 0);
    const totalInward = solidEntries.reduce((sum, e) => sum + (Number(e.inward) || 0), 0);
    const totalConsumption = solidEntries.reduce((sum, e) => sum + (Number(e.consumption) || 0), 0);
    const totalClosing = solidEntries.reduce((sum, e) => sum + (Number(e.closing) || 0), 0);

    const totalLiquidOpening = liquidEntries.reduce((sum, e) => sum + (Number(e.opening) || 0), 0);
    const totalLiquidInward = liquidEntries.reduce((sum, e) => sum + (Number(e.inward) || 0), 0);
    const totalLiquidConsumption = liquidEntries.reduce((sum, e) => sum + (Number(e.consumption) || 0), 0);
    const totalLiquidClosing = liquidEntries.reduce((sum, e) => sum + (Number(e.closing) || 0), 0);

    return {
      totalPlants,
      activePlants,
      latestDate,
      totalOpening: Math.round(totalOpening * 10) / 10,
      totalInward: Math.round(totalInward * 10) / 10,
      totalConsumption: Math.round(totalConsumption * 10) / 10,
      totalClosing: Math.round(totalClosing * 10) / 10,
      liquid: {
        opening: Math.round(totalLiquidOpening),
        inward: Math.round(totalLiquidInward),
        consumption: Math.round(totalLiquidConsumption),
        closing: Math.round(totalLiquidClosing)
      }
    };
  }, [plants, stockEntries]);

  // Chart 1: Material Consumption (Bar Chart)
  const materialConsumptionChartData = useMemo(() => {
    const dates = Array.from(new Set(stockEntries.map(e => e.date))).sort().reverse();
    const latestDate = dates[0] || new Date().toISOString().split('T')[0];
    const currentEntries = stockEntries.filter(e => e.date === latestDate);

    return ALL_MATERIALS.map((mat) => {
      const entries = currentEntries.filter(e => e.material === mat);
      const totalCon = entries.reduce((acc, curr) => acc + (Number(curr.consumption) || 0), 0);
      const totalInw = entries.reduce((acc, curr) => acc + (Number(curr.inward) || 0), 0);
      return {
        material: mat,
        consumption: Math.round(totalCon * 10) / 10,
        inward: Math.round(totalInw * 10) / 10,
        unit: MATERIAL_CONFIGS[mat].unit,
        color: MATERIAL_CONFIGS[mat].color
      };
    });
  }, [stockEntries]);

  // Chart 2: Stock Distribution (Donut Chart)
  const stockDistributionChartData = useMemo(() => {
    const dates = Array.from(new Set(stockEntries.map(e => e.date))).sort().reverse();
    const latestDate = dates[0] || new Date().toISOString().split('T')[0];
    const currentEntries = stockEntries.filter(e => e.date === latestDate && e.unit !== 'Ltr');

    const result = ALL_MATERIALS
      .filter(m => MATERIAL_CONFIGS[m].unit === 'MT')
      .map(mat => {
        const entries = currentEntries.filter(e => e.material === mat);
        const closing = entries.reduce((acc, curr) => acc + (Number(curr.closing) || 0), 0);
        return {
          name: mat,
          value: Math.round(closing * 10) / 10,
          color: MATERIAL_CONFIGS[mat].color
        };
      })
      .filter(item => item.value > 0);

    return result;
  }, [stockEntries]);

  // Chart 3: Plant-wise Closing Stock (Horizontal Bar)
  const plantWiseClosingChartData = useMemo(() => {
    const dates = Array.from(new Set(stockEntries.map(e => e.date))).sort().reverse();
    const latestDate = dates[0] || new Date().toISOString().split('T')[0];

    return plants.map(plant => {
      const plantEntries = stockEntries.filter(e => e.plant_id === plant.id && e.date === latestDate && e.unit !== 'Ltr');
      const totalClosingMT = plantEntries.reduce((acc, curr) => acc + (Number(curr.closing) || 0), 0);
      const totalConsumptionMT = plantEntries.reduce((acc, curr) => acc + (Number(curr.consumption) || 0), 0);

      return {
        plantName: plant.name,
        plantId: plant.id,
        closingStockMT: Math.round(totalClosingMT * 10) / 10,
        consumptionMT: Math.round(totalConsumptionMT * 10) / 10,
        status: plant.status
      };
    });
  }, [plants, stockEntries]);

  // Colors for Donut Chart
  const DONUT_COLORS = ['#0F6A3D', '#15803d', '#16a34a', '#22c55e', '#4ade80', '#86efac', '#059669', '#10b981'];

  return (
    <div className="space-y-6 pb-12">
      
      {/* Top Action Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 glass-panel p-5 rounded-2xl">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-xl sm:text-2xl font-black text-white tracking-tight">
              CEMX INDIA Stock Dashboard
            </h2>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-[#0F6A3D] text-white">
              Live Telemetry
            </span>
          </div>
          <p className="text-xs sm:text-sm text-white/60 mt-1">
            Real-time mass balance, aggregate silos, and cementitious inventory for {plants.length} batching plants.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            id="dashboard-refresh-btn"
            onClick={onRefreshData}
            disabled={isLoading}
            className="px-3.5 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-bold text-white flex items-center gap-2 transition-all"
          >
            <RefreshCw className={`w-3.5 h-3.5 text-[#0F6A3D] ${isLoading ? 'animate-spin' : ''}`} />
            <span>Sync Live Data</span>
          </button>

          <button
            id="dashboard-export-btn"
            onClick={() => exportToExcel(stockEntries, plants, 'CEMX_Consolidated_Stock', 'Dashboard Summary')}
            className="px-3.5 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-bold text-white flex items-center gap-2 transition-all"
          >
            <FileSpreadsheet className="w-3.5 h-3.5 text-[#0F6A3D]" />
            <span>Export Excel</span>
          </button>

          <button
            id="dashboard-add-stock-btn"
            onClick={() => onNavigateToModule('per-plant')}
            className="px-4 py-2 rounded-xl bg-[#0F6A3D] hover:bg-[#12804A] text-white text-xs font-bold flex items-center gap-2 transition-all shadow-lg shadow-[#0F6A3D]/30"
          >
            <Plus className="w-4 h-4" />
            <span>Update Daily Stock</span>
          </button>
        </div>
      </div>

      {/* KPI Cards: Total Plants, Total Opening Stock, Total Inward, Total Consumption, Total Closing Stock */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        
        {/* KPI 1: Total Plants */}
        <div 
          onClick={() => onNavigateToModule('plant-mgmt')}
          className="glass-panel glass-panel-hover p-4.5 rounded-2xl cursor-pointer relative overflow-hidden group"
        >
          <div className="flex items-center justify-between text-white/50 text-xs font-bold uppercase tracking-wider mb-2">
            <span>Total Plants</span>
            <div className="p-2 rounded-xl bg-[#0F6A3D]/20 text-[#0F6A3D] group-hover:bg-[#0F6A3D] group-hover:text-white transition-colors">
              <Building2 className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-black text-white tracking-tight">{kpiData.totalPlants}</span>
            <span className="text-xs text-white/60 font-semibold">Plants</span>
          </div>
          <div className="mt-2 text-[11px] text-[#0F6A3D] font-medium flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-[#0F6A3D]" />
            {kpiData.activePlants} active batching units
          </div>
        </div>

        {/* KPI 2: Total Opening Stock */}
        <div className="glass-panel glass-panel-hover p-4.5 rounded-2xl relative overflow-hidden">
          <div className="flex items-center justify-between text-white/50 text-xs font-bold uppercase tracking-wider mb-2">
            <span>Opening Stock</span>
            <div className="p-2 rounded-xl bg-white/5 text-white/70">
              <Layers className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-black text-white tracking-tight">{kpiData.totalOpening.toLocaleString()}</span>
            <span className="text-xs text-white/60 font-semibold">MT</span>
          </div>
          <div className="mt-2 text-[11px] text-white/50 font-medium">
            + {kpiData.liquid.opening.toLocaleString()} Ltr Admixture
          </div>
        </div>

        {/* KPI 3: Total Inward */}
        <div className="glass-panel glass-panel-hover p-4.5 rounded-2xl relative overflow-hidden">
          <div className="flex items-center justify-between text-white/50 text-xs font-bold uppercase tracking-wider mb-2">
            <span>Total Inward</span>
            <div className="p-2 rounded-xl bg-[#0F6A3D]/20 text-[#0F6A3D]">
              <PackagePlus className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-black text-white tracking-tight text-emerald-400">
              +{kpiData.totalInward.toLocaleString()}
            </span>
            <span className="text-xs text-white/60 font-semibold">MT</span>
          </div>
          <div className="mt-2 text-[11px] text-white/50 font-medium">
            + {kpiData.liquid.inward.toLocaleString()} Ltr Received
          </div>
        </div>

        {/* KPI 4: Total Consumption */}
        <div className="glass-panel glass-panel-hover p-4.5 rounded-2xl relative overflow-hidden">
          <div className="flex items-center justify-between text-white/50 text-xs font-bold uppercase tracking-wider mb-2">
            <span>Total Consumption</span>
            <div className="p-2 rounded-xl bg-rose-500/10 text-rose-400">
              <Flame className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-black text-white tracking-tight text-rose-300">
              -{kpiData.totalConsumption.toLocaleString()}
            </span>
            <span className="text-xs text-white/60 font-semibold">MT</span>
          </div>
          <div className="mt-2 text-[11px] text-white/50 font-medium">
            - {kpiData.liquid.consumption.toLocaleString()} Ltr Batched
          </div>
        </div>

        {/* KPI 5: Total Closing Stock */}
        <div className="glass-panel glass-panel-hover p-4.5 rounded-2xl relative overflow-hidden border-[#0F6A3D]/50 bg-[#0F6A3D]/10">
          <div className="flex items-center justify-between text-white/70 text-xs font-bold uppercase tracking-wider mb-2">
            <span>Total Closing Stock</span>
            <div className="p-2 rounded-xl bg-[#0F6A3D] text-white">
              <CheckCircle2 className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-black text-white tracking-tight">
              {kpiData.totalClosing.toLocaleString()}
            </span>
            <span className="text-xs text-white/60 font-semibold">MT</span>
          </div>
          <div className="mt-2 text-[11px] text-emerald-300 font-mono font-medium">
            Formula: Opening + Inward - Cons.
          </div>
        </div>

      </div>

      {/* Charts Section: 3 Dedicated Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Chart 1: Material Consumption (Bar Chart) */}
        <div className="lg:col-span-2 glass-panel p-5 rounded-2xl space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-[#0F6A3D]" />
                Material Consumption & Inward (Today)
              </h3>
              <p className="text-xs text-white/50">Comparative analysis of raw material consumption vs inward receipts</p>
            </div>
            <span className="text-xs font-mono text-white/60 bg-white/5 px-2.5 py-1 rounded-lg">
              Date: {kpiData.latestDate}
            </span>
          </div>

          <div className="h-72 w-full pt-4">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={materialConsumptionChartData} margin={{ top: 10, right: 10, left: -10, bottom: 25 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#262626" />
                <XAxis 
                  dataKey="material" 
                  stroke="#888888" 
                  fontSize={11} 
                  interval={0}
                  angle={-20}
                  textAnchor="end"
                />
                <YAxis stroke="#888888" fontSize={11} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#161616', borderColor: '#262626', borderRadius: '12px', color: '#fff' }}
                  itemStyle={{ fontSize: '12px' }}
                  formatter={(val: any, name: string) => [`${val}`, name === 'consumption' ? 'Consumption' : 'Inward']}
                />
                <Legend 
                  verticalAlign="top" 
                  align="right"
                  wrapperStyle={{ paddingBottom: '10px', fontSize: '12px' }} 
                />
                <Bar dataKey="consumption" name="Consumption" fill="#0F6A3D" radius={[6, 6, 0, 0]} />
                <Bar dataKey="inward" name="Inward Receipt" fill="#22c55e" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart 2: Stock Distribution (Donut Chart) */}
        <div className="glass-panel p-5 rounded-2xl space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-[#0F6A3D]" />
                Stock Distribution
              </h3>
              <p className="text-xs text-white/50">Cementitious & aggregate proportions (MT)</p>
            </div>
          </div>

          <div className="h-72 w-full flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={stockDistributionChartData}
                  cx="50%"
                  cy="50%"
                  innerRadius={55}
                  outerRadius={85}
                  paddingAngle={4}
                  dataKey="value"
                >
                  {stockDistributionChartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color || DONUT_COLORS[index % DONUT_COLORS.length]} stroke="#111111" strokeWidth={2} />
                  ))}
                </Pie>
                <Tooltip 
                  contentStyle={{ backgroundColor: '#161616', borderColor: '#262626', borderRadius: '12px', color: '#fff' }}
                  formatter={(val: any) => [`${val} MT`, 'Closing Stock']}
                />
                <Legend 
                  layout="horizontal" 
                  verticalAlign="bottom" 
                  align="center"
                  wrapperStyle={{ fontSize: '11px', paddingTop: '10px' }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

      </div>

      {/* Chart 3: Plant-wise Closing Stock (Horizontal Bar) */}
      <div className="glass-panel p-5 rounded-2xl space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-[#0F6A3D]" />
              Plant-wise Closing Stock & Consumption
            </h3>
            <p className="text-xs text-white/50">Aggregated inventory levels across all 6 manufacturing plants</p>
          </div>
          <button
            onClick={() => onNavigateToModule('per-plant')}
            className="text-xs font-bold text-[#0F6A3D] hover:text-[#15803d] flex items-center gap-1 self-start sm:self-auto"
          >
            <span>View plant ledger</span>
            <ArrowUpRight className="w-4 h-4" />
          </button>
        </div>

        <div className="h-64 w-full pt-2">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart 
              data={plantWiseClosingChartData} 
              layout="vertical"
              margin={{ top: 5, right: 30, left: 40, bottom: 5 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#262626" horizontal={false} />
              <XAxis type="number" stroke="#888888" fontSize={11} unit=" MT" />
              <YAxis dataKey="plantName" type="category" stroke="#FFFFFF" fontSize={12} fontStyle="bold" />
              <Tooltip 
                contentStyle={{ backgroundColor: '#161616', borderColor: '#262626', borderRadius: '12px', color: '#fff' }}
                formatter={(val: any, name: string) => [`${val} MT`, name === 'closingStockMT' ? 'Closing Stock' : 'Daily Consumption']}
              />
              <Legend 
                verticalAlign="top" 
                align="right"
                wrapperStyle={{ paddingBottom: '10px', fontSize: '12px' }} 
              />
              <Bar dataKey="closingStockMT" name="Closing Stock (MT)" fill="#0F6A3D" radius={[0, 6, 6, 0]} />
              <Bar dataKey="consumptionMT" name="Consumption (MT)" fill="#15803d" radius={[0, 6, 6, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Quick Plant Operational Overview Grid */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-base font-bold text-white">Batching Plant Network Overview</h3>
          <span className="text-xs text-white/50">{plants.length} Units Online</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {plants.map((plant) => {
            const plantEntries = stockEntries.filter(e => e.plant_id === plant.id && e.date === kpiData.latestDate);
            const plantClosingMT = plantEntries
              .filter(e => e.unit !== 'Ltr')
              .reduce((acc, curr) => acc + (Number(curr.closing) || 0), 0);

            return (
              <div 
                key={plant.id}
                className="glass-panel glass-panel-hover p-4.5 rounded-2xl flex flex-col justify-between space-y-4"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="px-2 py-0.5 rounded-lg text-[10px] font-mono font-bold bg-white/5 text-white/70">
                      {plant.code}
                    </span>
                    <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                      plant.status === 'active' 
                        ? 'bg-[#0F6A3D]/20 text-[#0F6A3D] border border-[#0F6A3D]/40' 
                        : 'bg-rose-500/20 text-rose-400 border border-rose-500/40'
                    }`}>
                      <span className={`w-1.5 h-1.5 rounded-full ${plant.status === 'active' ? 'bg-[#0F6A3D]' : 'bg-rose-500'}`} />
                      {plant.status.toUpperCase()}
                    </span>
                  </div>

                  <h4 className="text-base font-bold text-white mt-2">{plant.name}</h4>
                  <p className="text-xs text-white/50 line-clamp-1 mt-0.5">{plant.location}</p>
                </div>

                <div className="p-3 rounded-xl bg-black/40 border border-white/5 flex items-center justify-between">
                  <div>
                    <div className="text-[10px] text-white/50 font-bold uppercase">Current Inventory</div>
                    <div className="text-lg font-black text-white font-mono">{Math.round(plantClosingMT).toLocaleString()} MT</div>
                  </div>
                  <div className="text-right">
                    <div className="text-[10px] text-white/50 font-bold uppercase">Plant Capacity</div>
                    <div className="text-xs font-bold text-[#0F6A3D]">{plant.capacityM3Hr || 90} m³/hr</div>
                  </div>
                </div>

                <div className="flex items-center gap-2 pt-1">
                  <button
                    onClick={() => onSelectPlantForEdit(plant.id)}
                    className="flex-1 py-2 rounded-xl bg-[#0F6A3D]/20 hover:bg-[#0F6A3D] text-white text-xs font-bold border border-[#0F6A3D]/40 transition-colors flex items-center justify-center gap-1.5"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    <span>Manage Stock</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

    </div>
  );
};
