import React, { useState, useEffect } from 'react';
import { 
  Building2, 
  Truck, 
  Activity, 
  Layers, 
  TrendingUp, 
  AlertCircle, 
  CheckCircle2, 
  Clock, 
  MapPin, 
  Gauge, 
  Thermometer, 
  Droplets, 
  Zap, 
  RotateCw, 
  Plus, 
  Search, 
  Download, 
  Filter, 
  RefreshCw, 
  ShieldCheck, 
  Fuel, 
  ArrowUpRight,
  Sparkles,
  Phone,
  BarChart3,
  SlidersHorizontal
} from 'lucide-react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  LineChart, 
  Line, 
  Legend, 
  AreaChart, 
  Area 
} from 'recharts';
import confetti from 'canvas-confetti';
import { PlantInfo, DispatchOrder, QualityTestLog, FleetVehicle } from '../types';
import { PlantMapInteractive } from './PlantMapInteractive';
import { MOCK_DISPATCH_ORDERS, MOCK_QUALITY_LOGS, MOCK_FLEET_VEHICLES } from '../data/plantsData';

interface DashboardViewProps {
  plants: PlantInfo[];
  selectedPlant: PlantInfo | null;
  onSelectPlant: (plant: PlantInfo) => void;
  onOpenBooking: () => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  plants,
  selectedPlant,
  onSelectPlant,
  onOpenBooking
}) => {
  const [activeFilterPlantId, setActiveFilterPlantId] = useState<string>('all');
  const [orders, setOrders] = useState<DispatchOrder[]>(MOCK_DISPATCH_ORDERS);
  const [vehicles, setVehicles] = useState<FleetVehicle[]>(MOCK_FLEET_VEHICLES);
  const [searchQuery, setSearchQuery] = useState('');
  const [autoSimulate, setAutoSimulate] = useState(true);
  const [activeSubTab, setActiveSubTab] = useState<'overview' | 'orders' | 'silos' | 'fleet' | 'quality'>('overview');
  const [showOrderModal, setShowOrderModal] = useState(false);

  // New simulated dispatch form
  const [newClientName, setNewClientName] = useState('Shapoorji Pallonji EPC');
  const [newProjectSite, setNewProjectSite] = useState('Mangalore Coastal Highway Flyover Pier #12');
  const [newGrade, setNewGrade] = useState('M40 ArmaCrete High Strength');
  const [newQty, setNewQty] = useState(48);
  const [newPlantId, setNewPlantId] = useState(plants[0].id);

  // Simulated telemetry ticker
  useEffect(() => {
    if (!autoSimulate) return;

    const interval = setInterval(() => {
      setOrders(prevOrders => 
        prevOrders.map(order => {
          if (order.status === 'Batching') {
            return { ...order, status: 'In Transit', dispatchedM3: order.quantityM3 * 0.5 };
          }
          if (order.status === 'In Transit') {
            return { ...order, status: 'Pouring', dispatchedM3: order.quantityM3 * 0.85 };
          }
          return order;
        })
      );
    }, 12000);

    return () => clearInterval(interval);
  }, [autoSimulate]);

  // Aggregate Metrics
  const totalHourlyCapacity = plants.reduce((sum, p) => sum + p.capacityM3PerHour, 0);
  const totalTodayOutput = plants.reduce((sum, p) => sum + p.todayOutputM3, 0);
  const totalDailyTarget = plants.reduce((sum, p) => sum + p.dailyCapacityM3, 0);
  const totalMixers = plants.reduce((sum, p) => sum + p.totalTransitMixers, 0);
  const totalActiveMixers = plants.reduce((sum, p) => sum + p.activeMixersOnRoad, 0);
  const totalBoomPumps = plants.reduce((sum, p) => sum + p.concretePumps.boomPumps, 0);

  // Filtered dataset
  const currentPlant = activeFilterPlantId === 'all' 
    ? null 
    : plants.find(p => p.id === activeFilterPlantId) || null;

  const filteredOrders = orders.filter(o => {
    const matchesPlant = activeFilterPlantId === 'all' || o.plantId === activeFilterPlantId;
    const matchesSearch = o.clientName.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          o.projectSite.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          o.concreteGrade.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          o.id.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesPlant && matchesSearch;
  });

  const filteredVehicles = vehicles.filter(v => 
    activeFilterPlantId === 'all' || v.plantId === activeFilterPlantId
  );

  // Hourly production data for charts
  const hourlyOutputData = [
    { hour: '06:00', outputM3: 210, targetM3: 180 },
    { hour: '08:00', outputM3: 490, targetM3: 450 },
    { hour: '10:00', outputM3: 780, targetM3: 650 },
    { hour: '12:00', outputM3: 620, targetM3: 600 },
    { hour: '14:00', outputM3: 540, targetM3: 550 },
    { hour: '16:00', outputM3: 710, targetM3: 680 },
    { hour: '18:00', outputM3: 480, targetM3: 420 },
    { hour: '20:00 (Est)', outputM3: 320, targetM3: 300 },
  ];

  // Plant comparison output
  const plantOutputComparison = plants.map(p => ({
    name: p.shortName,
    output: p.todayOutputM3,
    capacity: p.dailyCapacityM3,
    color: p.color
  }));

  const handleSimulateDispatch = (e: React.FormEvent) => {
    e.preventDefault();
    const assignedPlant = plants.find(p => p.id === newPlantId) || plants[0];
    
    const newOrder: DispatchOrder = {
      id: `DSP-${Math.floor(8800 + Math.random() * 1000)}`,
      plantId: assignedPlant.id,
      plantName: assignedPlant.shortName,
      clientName: newClientName,
      projectSite: newProjectSite,
      concreteGrade: newGrade,
      quantityM3: newQty,
      dispatchedM3: 0,
      transitMixerId: `KA-${Math.floor(10 + Math.random() * 20)}-M-${Math.floor(1000 + Math.random() * 9000)}`,
      driverName: 'Suresh Bhat',
      dispatchTime: 'Just Now',
      eta: '45 mins (En route)',
      status: 'Batching',
      slumpMm: 130,
      batchTempC: 26.8,
    };

    setOrders([newOrder, ...orders]);
    setShowOrderModal(false);

    confetti({
      particleCount: 50,
      spread: 60,
      origin: { y: 0.6 }
    });
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 pb-20">
      {/* Top Command Banner */}
      <div className="bg-slate-900 border-b border-slate-800 py-6 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 flex items-center gap-1.5 animate-pulse">
                <span className="w-2 h-2 rounded-full bg-emerald-400" />
                6/6 BATCHING PLANTS ACTIVE
              </span>
              <span className="text-xs text-slate-400 font-mono">
                System Time: Real-time Telemetry Feed
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight mt-1 flex items-center gap-3">
              CemXindia 6-Plant Command Center
              <span className="text-xs font-mono px-2 py-0.5 rounded bg-orange-500/20 text-orange-400 border border-orange-500/40">
                v4.8 Enterprise
              </span>
            </h1>
            <p className="text-sm text-slate-400">
              Centralized SCADA, Batch Mixer Telemetry, GPS Mixer Fleet Dispatch, and Silo Inventory across Goa & Karnataka.
            </p>
          </div>

          {/* Quick Actions */}
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              id="btn-toggle-telemetry"
              onClick={() => setAutoSimulate(!autoSimulate)}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all border ${
                autoSimulate
                  ? 'bg-emerald-950/80 text-emerald-300 border-emerald-700/60'
                  : 'bg-slate-800 text-slate-400 border-slate-700'
              }`}
            >
              <RefreshCw className={`w-3.5 h-3.5 ${autoSimulate ? 'animate-spin' : ''}`} />
              {autoSimulate ? 'Telemetry Live' : 'Telemetry Paused'}
            </button>

            <button
              id="btn-new-batch-dispatch"
              onClick={() => setShowOrderModal(true)}
              className="px-4 py-2 rounded-xl text-xs font-black bg-orange-600 hover:bg-orange-500 text-white flex items-center gap-1.5 transition-all shadow-lg shadow-orange-600/30 hover:scale-[1.02]"
            >
              <Plus className="w-4 h-4" />
              Dispatch New Batch
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-6 space-y-6">
        
        {/* Top 5 KPI Summary Cards */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-3.5 sm:gap-4">
          <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4 shadow-lg relative overflow-hidden">
            <div className="text-slate-400 text-xs font-semibold uppercase flex items-center justify-between">
              <span>Total Network Capacity</span>
              <Gauge className="w-4 h-4 text-orange-400" />
            </div>
            <div className="text-2xl sm:text-3xl font-black text-white font-mono mt-1">
              {totalHourlyCapacity} <span className="text-xs text-slate-400 font-normal">m³/hr</span>
            </div>
            <div className="text-[11px] text-emerald-400 flex items-center gap-1 mt-1 font-medium">
              <TrendingUp className="w-3 h-3" /> 6 Automated Plants
            </div>
            <div className="absolute top-0 right-0 w-16 h-16 bg-orange-500/5 rounded-full blur-xl pointer-events-none" />
          </div>

          <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4 shadow-lg relative overflow-hidden">
            <div className="text-slate-400 text-xs font-semibold uppercase flex items-center justify-between">
              <span>Today's Total Output</span>
              <Activity className="w-4 h-4 text-emerald-400" />
            </div>
            <div className="text-2xl sm:text-3xl font-black text-emerald-400 font-mono mt-1">
              {totalTodayOutput.toLocaleString()} <span className="text-xs text-slate-400 font-normal">m³</span>
            </div>
            <div className="text-[11px] text-slate-300 flex items-center gap-1 mt-1">
              <span className="font-semibold">{Math.round((totalTodayOutput / totalDailyTarget) * 100)}%</span> of {totalDailyTarget} m³ target
            </div>
            <div className="w-full bg-slate-800 h-1.5 rounded-full mt-2 overflow-hidden">
              <div 
                className="bg-emerald-500 h-full rounded-full transition-all duration-500"
                style={{ width: `${(totalTodayOutput / totalDailyTarget) * 100}%` }}
              />
            </div>
          </div>

          <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4 shadow-lg relative overflow-hidden">
            <div className="text-slate-400 text-xs font-semibold uppercase flex items-center justify-between">
              <span>Transit Mixer Fleet</span>
              <Truck className="w-4 h-4 text-blue-400" />
            </div>
            <div className="text-2xl sm:text-3xl font-black text-white font-mono mt-1">
              {totalActiveMixers} <span className="text-xs text-slate-400 font-normal">/ {totalMixers} active</span>
            </div>
            <div className="text-[11px] text-blue-300 flex items-center gap-1 mt-1">
              <span>{totalMixers - totalActiveMixers} standby at yards</span>
            </div>
            <div className="w-full bg-slate-800 h-1.5 rounded-full mt-2 overflow-hidden">
              <div 
                className="bg-blue-500 h-full rounded-full transition-all duration-500"
                style={{ width: `${(totalActiveMixers / totalMixers) * 100}%` }}
              />
            </div>
          </div>

          <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4 shadow-lg relative overflow-hidden">
            <div className="text-slate-400 text-xs font-semibold uppercase flex items-center justify-between">
              <span>Heavy Concrete Pumps</span>
              <Zap className="w-4 h-4 text-amber-400" />
            </div>
            <div className="text-2xl sm:text-3xl font-black text-white font-mono mt-1">
              {totalBoomPumps} <span className="text-xs text-slate-400 font-normal">Boom (36-46m)</span>
            </div>
            <div className="text-[11px] text-amber-300 flex items-center gap-1 mt-1">
              <span>+ 15 Stationary Line Pumps</span>
            </div>
            <div className="text-[10px] text-slate-400 mt-1">100% Pumping Readiness</div>
          </div>

          <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4 shadow-lg relative overflow-hidden col-span-2 md:col-span-1">
            <div className="text-slate-400 text-xs font-semibold uppercase flex items-center justify-between">
              <span>Quality Assurance</span>
              <ShieldCheck className="w-4 h-4 text-purple-400" />
            </div>
            <div className="text-2xl sm:text-3xl font-black text-purple-400 font-mono mt-1">
              99.8%
            </div>
            <div className="text-[11px] text-emerald-400 flex items-center gap-1 mt-1">
              <CheckCircle2 className="w-3 h-3" /> NABL Test Pass Rate
            </div>
            <div className="text-[10px] text-slate-400 mt-1">IS 456:2000 Standard</div>
          </div>
        </div>

        {/* Plant Selector Filter Strip */}
        <div className="bg-slate-900/95 border border-slate-800 rounded-2xl p-3 flex flex-col md:flex-row md:items-center justify-between gap-3 shadow-md">
          <div className="flex items-center gap-2 overflow-x-auto pb-1 md:pb-0 scrollbar-none">
            <span className="text-xs font-bold uppercase text-slate-400 pl-2 whitespace-nowrap flex items-center gap-1">
              <Filter className="w-3.5 h-3.5 text-orange-400" /> Filter Hub:
            </span>
            
            <button
              id="filter-plant-all"
              onClick={() => {
                setActiveFilterPlantId('all');
                onSelectPlant(plants[0]);
              }}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
                activeFilterPlantId === 'all'
                  ? 'bg-orange-500 text-white shadow-md'
                  : 'bg-slate-950 text-slate-300 hover:bg-slate-800 hover:text-white border border-slate-800'
              }`}
            >
              All 6 Plants Network
            </button>

            {plants.map((p) => {
              const isSelected = activeFilterPlantId === p.id;
              return (
                <button
                  key={p.id}
                  id={`filter-plant-${p.id}`}
                  onClick={() => {
                    setActiveFilterPlantId(p.id);
                    onSelectPlant(p);
                  }}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap flex items-center gap-1.5 transition-all ${
                    isSelected
                      ? 'bg-slate-800 text-white border-2 shadow-md'
                      : 'bg-slate-950 text-slate-300 hover:bg-slate-800 hover:text-white border border-slate-800'
                  }`}
                  style={{ borderColor: isSelected ? p.color : undefined }}
                >
                  <span className="w-2 h-2 rounded-full" style={{ backgroundColor: p.color }} />
                  <span>{p.shortName}</span>
                  <span className="text-[10px] text-slate-400 font-mono">({p.capacityM3PerHour} m³/h)</span>
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2 text-xs font-semibold text-slate-400 pr-2">
            <span>Region Scope:</span>
            <span className="text-white bg-slate-800 px-2 py-0.5 rounded border border-slate-700">
              {activeFilterPlantId === 'all' ? 'Goa & Karnataka (All)' : currentPlant?.region}
            </span>
          </div>
        </div>

        {/* 6 Plant Grid Cards (High Density Telemetry) */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {plants
            .filter(p => activeFilterPlantId === 'all' || p.id === activeFilterPlantId)
            .map((plant) => {
              const isSelected = selectedPlant?.id === plant.id;
              return (
                <div
                  key={plant.id}
                  id={`dashboard-card-${plant.id}`}
                  onClick={() => onSelectPlant(plant)}
                  className={`bg-slate-900/90 rounded-2xl border transition-all p-4 shadow-xl hover:border-orange-500/50 cursor-pointer ${
                    isSelected ? 'ring-2 ring-orange-500 border-orange-500 bg-slate-900' : 'border-slate-800'
                  }`}
                >
                  {/* Card Header */}
                  <div className="flex items-start justify-between border-b border-slate-800 pb-3">
                    <div className="flex items-center gap-2.5">
                      <div 
                        className="w-8 h-8 rounded-xl flex items-center justify-center text-white font-black text-xs shadow-md"
                        style={{ backgroundColor: plant.color }}
                      >
                        <Building2 className="w-4 h-4" />
                      </div>
                      <div>
                        <h4 className="text-sm font-black text-white flex items-center gap-1.5">
                          {plant.shortName}
                          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                        </h4>
                        <span className="text-[11px] text-slate-400">{plant.city}</span>
                      </div>
                    </div>

                    <span className="text-[10px] font-mono font-bold text-emerald-400 bg-emerald-950/80 px-2 py-0.5 rounded-full border border-emerald-800">
                      {plant.uptimePercent}% Uptime
                    </span>
                  </div>

                  {/* Key Plant Data Matrix */}
                  <div className="grid grid-cols-3 gap-2 my-3 text-center">
                    <div className="bg-slate-950 p-2 rounded-xl border border-slate-800">
                      <span className="text-[10px] text-slate-400 block uppercase">Capacity</span>
                      <span className="text-sm font-black text-white font-mono">{plant.capacityM3PerHour}</span>
                      <span className="text-[9px] text-slate-400 block">m³/hr</span>
                    </div>

                    <div className="bg-slate-950 p-2 rounded-xl border border-slate-800">
                      <span className="text-[10px] text-slate-400 block uppercase">Today Output</span>
                      <span className="text-sm font-black text-orange-400 font-mono">{plant.todayOutputM3}</span>
                      <span className="text-[9px] text-slate-400 block">m³ poured</span>
                    </div>

                    <div className="bg-slate-950 p-2 rounded-xl border border-slate-800">
                      <span className="text-[10px] text-slate-400 block uppercase">Mixers On Road</span>
                      <span className="text-sm font-black text-blue-400 font-mono">{plant.activeMixersOnRoad} / {plant.totalTransitMixers}</span>
                      <span className="text-[9px] text-slate-400 block">active</span>
                    </div>
                  </div>

                  {/* Silo Summary Bars */}
                  <div className="space-y-1.5 bg-slate-950/70 p-2.5 rounded-xl border border-slate-800/80 mb-3">
                    <div className="text-[10px] font-bold text-slate-300 uppercase flex justify-between">
                      <span>Cement Silos ({plant.silos.length} Units)</span>
                      <span className="text-emerald-400 font-mono">Avg {Math.round(plant.silos.reduce((a, s) => a + s.percentage, 0) / plant.silos.length)}%</span>
                    </div>
                    <div className="grid grid-cols-4 gap-1">
                      {plant.silos.map((silo, idx) => (
                        <div key={idx} className="flex flex-col">
                          <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden">
                            <div 
                              className="bg-orange-500 h-full rounded-full" 
                              style={{ width: `${silo.percentage}%` }}
                            />
                          </div>
                          <span className="text-[8px] text-slate-400 font-mono truncate mt-0.5">
                            {silo.material.split(' ')[0]}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* IoT Live Sensor Strip */}
                  <div className="grid grid-cols-3 gap-2 text-[10px] text-slate-300 border-t border-slate-800/80 pt-2.5">
                    <div className="flex items-center gap-1">
                      <Thermometer className="w-3 h-3 text-red-400" />
                      <span>{plant.iotSensors.batchTempC}°C Batch</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <Droplets className="w-3 h-3 text-blue-400" />
                      <span>{plant.iotSensors.moisturePercent}% Moisture</span>
                    </div>
                    <div className="flex items-center gap-1 font-mono text-orange-400 font-bold">
                      <Gauge className="w-3 h-3" />
                      <span>{plant.iotSensors.averageSlumpMm}mm Slump</span>
                    </div>
                  </div>

                  {/* Card Action footer */}
                  <div className="mt-3 pt-2.5 border-t border-slate-800 flex items-center justify-between text-xs">
                    <span className="text-[11px] text-slate-400 truncate max-w-[160px]">
                      📍 {plant.highway.split('(')[0]}
                    </span>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setActiveFilterPlantId(plant.id);
                        onSelectPlant(plant);
                      }}
                      className="text-orange-400 hover:text-orange-300 font-bold flex items-center gap-1 hover:underline"
                    >
                      Deep Telemetry <ArrowUpRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
        </div>

        {/* 3D Map Section embedded directly into Dashboard */}
        <div className="mt-6">
          <PlantMapInteractive
            plants={plants}
            selectedPlant={selectedPlant}
            onSelectPlant={(plant) => {
              onSelectPlant(plant);
              setActiveFilterPlantId(plant.id);
            }}
            onOpenDashboardForPlant={(plant) => {
              setActiveFilterPlantId(plant.id);
              onSelectPlant(plant);
            }}
            onOpenBookingForPlant={() => onOpenBooking()}
            showFullDetails={false}
          />
        </div>

        {/* Sub-Navigation Tabs within Dashboard */}
        <div className="flex items-center border-b border-slate-800 space-x-2 pt-4">
          <button
            onClick={() => setActiveSubTab('overview')}
            className={`pb-3 px-4 text-xs sm:text-sm font-bold flex items-center gap-1.5 transition-all border-b-2 ${
              activeSubTab === 'overview'
                ? 'border-orange-500 text-orange-400'
                : 'border-transparent text-slate-400 hover:text-white'
            }`}
          >
            <BarChart3 className="w-4 h-4" /> Live Production & Analytics
          </button>

          <button
            onClick={() => setActiveSubTab('orders')}
            className={`pb-3 px-4 text-xs sm:text-sm font-bold flex items-center gap-1.5 transition-all border-b-2 ${
              activeSubTab === 'orders'
                ? 'border-orange-500 text-orange-400'
                : 'border-transparent text-slate-400 hover:text-white'
            }`}
          >
            <Truck className="w-4 h-4" /> Real-Time Dispatches ({filteredOrders.length})
          </button>

          <button
            onClick={() => setActiveSubTab('fleet')}
            className={`pb-3 px-4 text-xs sm:text-sm font-bold flex items-center gap-1.5 transition-all border-b-2 ${
              activeSubTab === 'fleet'
                ? 'border-orange-500 text-orange-400'
                : 'border-transparent text-slate-400 hover:text-white'
            }`}
          >
            <Gauge className="w-4 h-4" /> GPS Fleet Telemetry ({filteredVehicles.length})
          </button>

          <button
            onClick={() => setActiveSubTab('silos')}
            className={`pb-3 px-4 text-xs sm:text-sm font-bold flex items-center gap-1.5 transition-all border-b-2 ${
              activeSubTab === 'silos'
                ? 'border-orange-500 text-orange-400'
                : 'border-transparent text-slate-400 hover:text-white'
            }`}
          >
            <Layers className="w-4 h-4" /> Silo & Aggregate Stocks
          </button>

          <button
            onClick={() => setActiveSubTab('quality')}
            className={`pb-3 px-4 text-xs sm:text-sm font-bold flex items-center gap-1.5 transition-all border-b-2 ${
              activeSubTab === 'quality'
                ? 'border-orange-500 text-orange-400'
                : 'border-transparent text-slate-400 hover:text-white'
            }`}
          >
            <ShieldCheck className="w-4 h-4" /> NABL Quality Test Logs
          </button>
        </div>

        {/* Tab 1: Overview & Production Charts */}
        {activeSubTab === 'overview' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Hourly Batching Volume Chart */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xl">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h4 className="text-base font-black text-white">Today's Hourly Concrete Output</h4>
                  <p className="text-xs text-slate-400">Actual Poured (m³) vs Target Schedule</p>
                </div>
                <span className="text-xs font-mono bg-slate-800 text-orange-400 px-2.5 py-1 rounded-lg border border-slate-700">
                  SCADA Synchronized
                </span>
              </div>

              <div className="h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={hourlyOutputData}>
                    <defs>
                      <linearGradient id="outputColor" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#F97316" stopOpacity={0.4} />
                        <stop offset="95%" stopColor="#F97316" stopOpacity={0.0} />
                      </linearGradient>
                      <linearGradient id="targetColor" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#38BDF8" stopOpacity={0.2} />
                        <stop offset="95%" stopColor="#38BDF8" stopOpacity={0.0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                    <XAxis dataKey="hour" stroke="#94A3B8" fontSize={11} />
                    <YAxis stroke="#94A3B8" fontSize={11} />
                    <Tooltip 
                      contentStyle={{ backgroundColor: '#0F172A', borderColor: '#334155', borderRadius: '8px' }}
                      itemStyle={{ color: '#F8FAFC' }}
                    />
                    <Legend />
                    <Area type="monotone" dataKey="outputM3" name="Actual Poured (m³)" stroke="#F97316" strokeWidth={2.5} fillOpacity={1} fill="url(#outputColor)" />
                    <Area type="monotone" dataKey="targetM3" name="Target Schedule (m³)" stroke="#38BDF8" strokeWidth={2} strokeDasharray="4 4" fillOpacity={1} fill="url(#targetColor)" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Plant Capacity vs Output Comparison */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xl">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h4 className="text-base font-black text-white">6-Plant Output Comparison</h4>
                  <p className="text-xs text-slate-400">Current Daily Pours vs Designed Capacity (m³)</p>
                </div>
                <span className="text-xs font-mono bg-emerald-950 text-emerald-400 px-2.5 py-1 rounded-lg border border-emerald-800">
                  98.6% Network Eff.
                </span>
              </div>

              <div className="h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={plantOutputComparison} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                    <XAxis dataKey="name" stroke="#94A3B8" fontSize={10} />
                    <YAxis stroke="#94A3B8" fontSize={11} />
                    <Tooltip 
                      contentStyle={{ backgroundColor: '#0F172A', borderColor: '#334155', borderRadius: '8px' }}
                      itemStyle={{ color: '#F8FAFC' }}
                    />
                    <Legend />
                    <Bar dataKey="output" name="Today Output (m³)" fill="#F97316" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="capacity" name="Daily Target (m³)" fill="#475569" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        )}

        {/* Tab 2: Real-time Dispatch Orders Queue */}
        {activeSubTab === 'orders' && (
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xl space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h4 className="text-lg font-black text-white">Active Dispatch & Batching Orders</h4>
                <p className="text-xs text-slate-400">Real-time status tracking from computerized batching plant to jobsite pour</p>
              </div>

              <div className="relative w-full sm:w-72">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Search project, client, grade..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-orange-500"
                />
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-950 text-slate-400 uppercase text-[10px] font-bold border-b border-slate-800">
                  <tr>
                    <th className="py-3 px-3">Order ID</th>
                    <th className="py-3 px-3">Plant</th>
                    <th className="py-3 px-3">Client & Project Site</th>
                    <th className="py-3 px-3">Concrete Grade</th>
                    <th className="py-3 px-3">Quantity</th>
                    <th className="py-3 px-3">Transit Mixer / Driver</th>
                    <th className="py-3 px-3">Slump / Temp</th>
                    <th className="py-3 px-3">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800">
                  {filteredOrders.map((order) => (
                    <tr key={order.id} className="hover:bg-slate-850/50 transition-colors">
                      <td className="py-3 px-3 font-mono font-bold text-orange-400">{order.id}</td>
                      <td className="py-3 px-3">
                        <span className="font-bold text-white bg-slate-800 px-2 py-0.5 rounded border border-slate-700">
                          {order.plantName}
                        </span>
                      </td>
                      <td className="py-3 px-3">
                        <div className="font-bold text-white">{order.clientName}</div>
                        <div className="text-[11px] text-slate-400 truncate max-w-xs">{order.projectSite}</div>
                      </td>
                      <td className="py-3 px-3 font-semibold text-slate-200">{order.concreteGrade}</td>
                      <td className="py-3 px-3 font-mono">
                        <span className="text-white font-bold">{order.dispatchedM3}</span> / {order.quantityM3} m³
                        <div className="w-20 bg-slate-800 h-1 rounded-full mt-1 overflow-hidden">
                          <div 
                            className="bg-orange-500 h-full rounded-full"
                            style={{ width: `${(order.dispatchedM3 / order.quantityM3) * 100}%` }}
                          />
                        </div>
                      </td>
                      <td className="py-3 px-3 font-mono">
                        <div className="text-white font-bold">{order.transitMixerId}</div>
                        <div className="text-[10px] text-slate-400">{order.driverName}</div>
                      </td>
                      <td className="py-3 px-3 font-mono">
                        <span className="text-orange-400 font-bold">{order.slumpMm} mm</span>
                        <span className="text-slate-400 text-[10px] block">{order.batchTempC}°C</span>
                      </td>
                      <td className="py-3 px-3">
                        <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                          order.status === 'Pouring'
                            ? 'bg-purple-950 text-purple-400 border border-purple-800 animate-pulse'
                            : order.status === 'In Transit'
                            ? 'bg-blue-950 text-blue-400 border border-blue-800'
                            : order.status === 'Batching'
                            ? 'bg-amber-950 text-amber-400 border border-amber-800'
                            : 'bg-emerald-950 text-emerald-400 border border-emerald-800'
                        }`}>
                          {order.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Tab 3: GPS Fleet Telemetry */}
        {activeSubTab === 'fleet' && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredVehicles.map((veh) => (
              <div key={veh.id} className="bg-slate-900 border border-slate-800 rounded-2xl p-4 shadow-xl">
                <div className="flex items-center justify-between border-b border-slate-800 pb-2.5 mb-3">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-lg bg-slate-950 border border-slate-800 flex items-center justify-center text-orange-400">
                      <Truck className="w-4 h-4" />
                    </div>
                    <div>
                      <span className="text-xs font-mono font-black text-white">{veh.vehicleNo}</span>
                      <span className="text-[10px] text-slate-400 block">{veh.type}</span>
                    </div>
                  </div>

                  <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                    veh.status === 'On Route' ? 'bg-blue-950 text-blue-400 border border-blue-800' :
                    veh.status === 'Unloading' ? 'bg-purple-950 text-purple-400 border border-purple-800' :
                    veh.status === 'Loading' ? 'bg-amber-950 text-amber-400 border border-amber-800' :
                    'bg-slate-800 text-slate-400'
                  }`}>
                    {veh.status}
                  </span>
                </div>

                <div className="space-y-2 text-xs">
                  <div className="flex items-center justify-between text-slate-300">
                    <span className="text-slate-400 flex items-center gap-1"><MapPin className="w-3.5 h-3.5 text-orange-400" /> Current Location:</span>
                    <span className="font-semibold text-right truncate max-w-[180px]">{veh.currentLocation}</span>
                  </div>

                  <div className="grid grid-cols-3 gap-2 pt-1 text-center font-mono">
                    <div className="bg-slate-950 p-1.5 rounded-lg border border-slate-800">
                      <span className="text-[9px] text-slate-400 block uppercase">Speed</span>
                      <span className="font-bold text-white">{veh.speedKmH} km/h</span>
                    </div>
                    <div className="bg-slate-950 p-1.5 rounded-lg border border-slate-800">
                      <span className="text-[9px] text-slate-400 block uppercase">Drum RPM</span>
                      <span className="font-bold text-orange-400">{veh.drumRotationRpm} RPM</span>
                    </div>
                    <div className="bg-slate-950 p-1.5 rounded-lg border border-slate-800">
                      <span className="text-[9px] text-slate-400 block uppercase">Fuel</span>
                      <span className="font-bold text-emerald-400">{veh.fuelLevelPercent}%</span>
                    </div>
                  </div>

                  <div className="text-[11px] text-slate-400 pt-1 flex justify-between">
                    <span>Driver: <strong className="text-slate-200">{veh.driver}</strong></span>
                    <span>Drum State: <strong className="text-orange-400">{veh.drumDirection}</strong></span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Tab 4: Silos & Aggregates Storage */}
        {activeSubTab === 'silos' && (
          <div className="space-y-6">
            {(currentPlant ? [currentPlant] : plants).map((plant) => (
              <div key={plant.id} className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xl">
                <div className="flex items-center justify-between border-b border-slate-800 pb-3 mb-4">
                  <div className="flex items-center gap-2.5">
                    <span className="w-3 h-3 rounded-full" style={{ backgroundColor: plant.color }} />
                    <h4 className="text-base font-black text-white">{plant.name} — Material Inventory</h4>
                  </div>
                  <span className="text-xs text-slate-400">{plant.city}</span>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {/* Cement Silos */}
                  <div>
                    <h5 className="text-xs font-bold uppercase text-orange-400 mb-3 flex items-center gap-1.5">
                      <Building2 className="w-3.5 h-3.5" /> Cement & Supplementary Silos
                    </h5>
                    <div className="space-y-3">
                      {plant.silos.map((silo, idx) => (
                        <div key={idx} className="bg-slate-950 p-3 rounded-xl border border-slate-800">
                          <div className="flex justify-between text-xs font-semibold mb-1">
                            <span className="text-white">{silo.material}</span>
                            <span className="text-orange-400 font-mono">{silo.currentTons} / {silo.capacityTons} Tons ({silo.percentage}%)</span>
                          </div>
                          <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
                            <div 
                              className="bg-orange-500 h-full rounded-full transition-all duration-500"
                              style={{ width: `${silo.percentage}%` }}
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Aggregate Bins */}
                  <div>
                    <h5 className="text-xs font-bold uppercase text-emerald-400 mb-3 flex items-center gap-1.5">
                      <Layers className="w-3.5 h-3.5" /> Aggregate & Sand Stockyards
                    </h5>
                    <div className="space-y-3">
                      {plant.aggregatesStock.map((agg, idx) => {
                        const percent = Math.round((agg.stockTons / agg.maxTons) * 100);
                        return (
                          <div key={idx} className="bg-slate-950 p-3 rounded-xl border border-slate-800">
                            <div className="flex justify-between text-xs font-semibold mb-1">
                              <span className="text-white">{agg.material}</span>
                              <span className="text-emerald-400 font-mono">{agg.stockTons} / {agg.maxTons} Tons ({percent}%)</span>
                            </div>
                            <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
                              <div 
                                className="bg-emerald-500 h-full rounded-full transition-all duration-500"
                                style={{ width: `${percent}%` }}
                              />
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Tab 5: Quality Logs */}
        {activeSubTab === 'quality' && (
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xl space-y-4">
            <div>
              <h4 className="text-lg font-black text-white">NABL Quality Test Reports & Compressive Strengths</h4>
              <p className="text-xs text-slate-400">Tested as per IS 516 (Methods of Tests for Strength of Concrete) & IS 1199 (Fresh Concrete)</p>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-950 text-slate-400 uppercase text-[10px] font-bold border-b border-slate-800">
                  <tr>
                    <th className="py-3 px-3">QC Report ID</th>
                    <th className="py-3 px-3">Plant & Batch No</th>
                    <th className="py-3 px-3">Grade</th>
                    <th className="py-3 px-3">Slump (Fresh)</th>
                    <th className="py-3 px-3">7-Day Strength</th>
                    <th className="py-3 px-3">28-Day Strength</th>
                    <th className="py-3 px-3">Target Spec</th>
                    <th className="py-3 px-3">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800">
                  {MOCK_QUALITY_LOGS.map((qc) => (
                    <tr key={qc.id} className="hover:bg-slate-850/50 transition-colors">
                      <td className="py-3 px-3 font-mono font-bold text-orange-400">{qc.id}</td>
                      <td className="py-3 px-3">
                        <div className="font-bold text-white">{qc.plantName}</div>
                        <div className="text-[10px] text-slate-400 font-mono">{qc.batchNo}</div>
                      </td>
                      <td className="py-3 px-3 font-semibold text-slate-200">{qc.grade}</td>
                      <td className="py-3 px-3 font-mono font-bold text-white">{qc.slumpMm} mm</td>
                      <td className="py-3 px-3 font-mono font-bold text-amber-400">{qc.strength7DayMpa} MPa</td>
                      <td className="py-3 px-3 font-mono font-bold text-emerald-400">{qc.strength28DayMpa} MPa</td>
                      <td className="py-3 px-3 font-mono text-slate-400">{qc.targetStrengthMpa} MPa</td>
                      <td className="py-3 px-3">
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-emerald-950 text-emerald-400 border border-emerald-800">
                          <CheckCircle2 className="w-3 h-3" /> {qc.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

      </div>

      {/* Modal: Dispatch New Simulated Batch */}
      {showOrderModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-in fade-in duration-150">
          <div className="bg-slate-900 border border-slate-700 rounded-2xl max-w-lg w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div>
                <h3 className="text-lg font-black text-white">Schedule Concrete Dispatch</h3>
                <p className="text-xs text-slate-400">Add active pour batch to SCADA telemetry queue</p>
              </div>
              <button
                onClick={() => setShowOrderModal(false)}
                className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSimulateDispatch} className="space-y-3.5 text-xs">
              <div>
                <label className="block text-slate-300 font-bold mb-1">Select Origin Batching Plant</label>
                <select
                  value={newPlantId}
                  onChange={(e) => setNewPlantId(e.target.value)}
                  className="w-full p-2.5 bg-slate-950 border border-slate-800 rounded-xl text-white focus:border-orange-500 focus:outline-none"
                >
                  {plants.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name} ({p.city}) — {p.capacityM3PerHour} m³/h
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-slate-300 font-bold mb-1">Client / Contractor Name</label>
                <input
                  type="text"
                  required
                  value={newClientName}
                  onChange={(e) => setNewClientName(e.target.value)}
                  className="w-full p-2.5 bg-slate-950 border border-slate-800 rounded-xl text-white focus:border-orange-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-slate-300 font-bold mb-1">Project Site Location</label>
                <input
                  type="text"
                  required
                  value={newProjectSite}
                  onChange={(e) => setNewProjectSite(e.target.value)}
                  className="w-full p-2.5 bg-slate-950 border border-slate-800 rounded-xl text-white focus:border-orange-500 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 font-bold mb-1">Concrete Mix Grade</label>
                  <select
                    value={newGrade}
                    onChange={(e) => setNewGrade(e.target.value)}
                    className="w-full p-2.5 bg-slate-950 border border-slate-800 rounded-xl text-white focus:border-orange-500 focus:outline-none"
                  >
                    <option value="M40 ArmaCrete High Strength">M40 ArmaCrete™</option>
                    <option value="M35 SilkFlow Self-Compacting">M35 SilkFlow™ SCC</option>
                    <option value="M45 AquaShield Marine Waterproof">M45 AquaShield™</option>
                    <option value="M40 PaveCrete PQC Pavement">M40 PaveCrete™ PQC</option>
                    <option value="M25 Standard Structural RMC">M25 Standard RMC</option>
                    <option value="M30 FibreForce Steel Fibre">M30 FibreForce™</option>
                  </select>
                </div>

                <div>
                  <label className="block text-slate-300 font-bold mb-1">Volume (m³)</label>
                  <input
                    type="number"
                    min="6"
                    max="500"
                    value={newQty}
                    onChange={(e) => setNewQty(Number(e.target.value))}
                    className="w-full p-2.5 bg-slate-950 border border-slate-800 rounded-xl text-white font-mono focus:border-orange-500 focus:outline-none"
                  />
                </div>
              </div>

              <div className="pt-3 border-t border-slate-800 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowOrderModal(false)}
                  className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-orange-600 hover:bg-orange-500 text-white font-bold rounded-xl shadow-lg shadow-orange-600/30"
                >
                  Confirm & Batch Pour
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
