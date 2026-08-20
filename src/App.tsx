import React, { useState, useEffect, useCallback } from 'react';
import { Header, ActiveTab } from './components/Header';
import { DashboardSimple } from './components/DashboardSimple';
import { StockReportModule } from './components/StockReportModule';
import { MonthlyTotalQuantityModule } from './components/MonthlyTotalQuantityModule';
import { ManageStoreModule } from './components/ManageStoreModule';
import { AuthModal } from './components/AuthModal';
import { SupabaseModal } from './components/SupabaseModal';
import { Plant, StockEntry, UserProfile } from './types';
import { 
  fetchAllPlants, 
  fetchStockEntries, 
  batchSaveStockEntries,
  saveLocalPlants,
  saveLocalStockEntries,
  getLocalUsers,
  saveLocalUsers,
  getLocalCurrentUser,
  saveLocalCurrentUser,
  isSupabaseConfigured
} from './lib/supabase';
import { INITIAL_PLANTS, generateDefaultStockEntries } from './data/initialData';
import { cascadeStockContinuity } from './utils/stockContinuity';

export function App() {
  // 4 Active Taskbars / Tabs
  const [activeTab, setActiveTab] = useState<ActiveTab>('dashboard');

  // Data State
  const [plants, setPlants] = useState<Plant[]>(INITIAL_PLANTS);
  const [stockEntries, setStockEntries] = useState<StockEntry[]>([]);
  const [isDbLive, setIsDbLive] = useState<boolean>(isSupabaseConfigured);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isSavingStock, setIsSavingStock] = useState<boolean>(false);

  // User / Auth State (Persisted in localStorage with Shreesha as default Super Admin)
  const [availableUsers, setAvailableUsers] = useState<UserProfile[]>(() => getLocalUsers());
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(() => getLocalCurrentUser());
  const [authModalOpen, setAuthModalOpen] = useState<boolean>(false);
  const [supabaseModalOpen, setSupabaseModalOpen] = useState<boolean>(false);

  // Initial Data Loader
  const loadAllData = useCallback(async () => {
    setIsLoading(true);
    try {
      const [plantsRes, stockRes] = await Promise.all([
        fetchAllPlants(),
        fetchStockEntries()
      ]);
      if (plantsRes.data && plantsRes.data.length > 0) {
        setPlants(plantsRes.data);
      } else {
        setPlants(INITIAL_PLANTS);
      }

      if (stockRes.data && stockRes.data.length > 0) {
        const { updatedEntries } = cascadeStockContinuity(stockRes.data);
        setStockEntries(updatedEntries);
      } else {
        const defaultEntries = generateDefaultStockEntries();
        const { updatedEntries } = cascadeStockContinuity(defaultEntries);
        saveLocalStockEntries(updatedEntries);
        setStockEntries(updatedEntries);
      }

      setIsDbLive(plantsRes.isLive || isSupabaseConfigured);
    } catch (err) {
      console.error('Failed to load application data:', err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAllData();
  }, [loadAllData]);

  // Auth & User Switch Handler
  const handleSelectUser = (user: UserProfile | null) => {
    setCurrentUser(user);
    saveLocalCurrentUser(user);
  };

  // Add / Update User Handler
  const handleSaveUser = async (user: UserProfile) => {
    const exists = availableUsers.some(u => u.id === user.id);
    let updatedList: UserProfile[];
    if (exists) {
      updatedList = availableUsers.map(u => u.id === user.id ? user : u);
    } else {
      updatedList = [...availableUsers, user];
    }
    setAvailableUsers(updatedList);
    saveLocalUsers(updatedList);
  };

  // Delete User Handler
  const handleDeleteUser = async (userId: string) => {
    // Cannot delete primary super admin
    const target = availableUsers.find(u => u.id === userId);
    if (target?.role === 'Super Admin' && target.name.toLowerCase() === 'shreesha') {
      alert('Primary Super Admin account (Shreesha) cannot be removed.');
      return;
    }
    const updatedList = availableUsers.filter(u => u.id !== userId);
    setAvailableUsers(updatedList);
    saveLocalUsers(updatedList);
    if (currentUser?.id === userId) {
      handleSelectUser(updatedList[0] || null);
    }
  };

  // Stock Batch Save Handler with automatic cascade across all future dates
  const handleSaveStockBatch = async (entries: StockEntry[]) => {
    setIsSavingStock(true);
    try {
      // Cascade changes through the complete history for affected plants and materials
      const { updatedEntries } = cascadeStockContinuity(stockEntries, entries);
      
      // Save full synced batch
      await batchSaveStockEntries(updatedEntries);
      const updatedStockRes = await fetchStockEntries();
      setStockEntries(updatedStockRes.data);
    } catch (err) {
      console.error('Error saving stock entries:', err);
    } finally {
      setIsSavingStock(false);
    }
  };

  // Single Stock Entry Delete
  const handleDeleteStockEntry = async (id: string) => {
    const remaining = stockEntries.filter(e => e.id !== id);
    saveLocalStockEntries(remaining);
    setStockEntries(remaining);
  };

  // Plant Save Handler (Add / Edit)
  const handleSavePlant = async (plant: Plant) => {
    const exists = plants.some(p => p.id === plant.id);
    let updated: Plant[];
    if (exists) {
      updated = plants.map(p => p.id === plant.id ? plant : p);
    } else {
      updated = [...plants, plant];
    }
    saveLocalPlants(updated);
    setPlants(updated);
  };

  // Plant Delete Handler
  const handleDeletePlant = async (plantId: string) => {
    const updated = plants.filter(p => p.id !== plantId);
    saveLocalPlants(updated);
    setPlants(updated);
  };

  return (
    <div className="min-h-screen bg-slate-100 text-slate-900 flex flex-col font-sans antialiased selection:bg-[#0F6A3D] selection:text-white">
      
      {/* Top Fixed Header with 4 Taskbar Tabs: Dashboard, Stock Report, Monthly Total Quantity, Manage Store */}
      <Header
        currentTab={activeTab}
        onSelectTab={setActiveTab}
        currentUser={currentUser}
        onLogout={() => handleSelectUser(null)}
        onOpenAuth={() => setAuthModalOpen(true)}
        onOpenSupabaseModal={() => setSupabaseModalOpen(true)}
        isDbLive={isDbLive}
      />

      {/* Main Content Area */}
      <main className="flex-1 w-full max-w-[1600px] mx-auto p-4 sm:p-6 lg:p-8">
        
        {/* TASKBAR TAB 1: DASHBOARD (6 Plants + Picture) */}
        {activeTab === 'dashboard' && (
          <DashboardSimple
            plants={plants}
            onNavigateToStockReport={() => setActiveTab('stock-report')}
          />
        )}

        {/* TASKBAR TAB 2: STOCK REPORT (8 Materials, Day-wise Date Filter, Admin Data Access Controls, Excel/PDF/CSV) */}
        {activeTab === 'stock-report' && (
          <StockReportModule
            plants={plants}
            stockEntries={stockEntries}
            onSaveBatch={handleSaveStockBatch}
            onDeleteEntry={handleDeleteStockEntry}
            isSaving={isSavingStock}
            onRefreshData={loadAllData}
            currentUser={currentUser}
            onOpenAuthModal={() => setAuthModalOpen(true)}
          />
        )}

        {/* TASKBAR TAB 3: MONTHLY TOTAL QUANTITY (Monthly Consumption & Inward, 30th/31st Closing, Excel/PDF/CSV) */}
        {activeTab === 'monthly-quantity' && (
          <MonthlyTotalQuantityModule
            plants={plants}
            stockEntries={stockEntries}
          />
        )}

        {/* TASKBAR TAB 4: MANAGE STORE (Plant Names & Edit Option + User & Password Management) */}
        {activeTab === 'manage-store' && (
          <ManageStoreModule
            plants={plants}
            onSavePlant={handleSavePlant}
            onDeletePlant={handleDeletePlant}
            currentUser={currentUser}
            availableUsers={availableUsers}
            onSaveUser={handleSaveUser}
            onDeleteUser={handleDeleteUser}
            onOpenAuthModal={() => setAuthModalOpen(true)}
          />
        )}

      </main>

      {/* Auth Modal with Password Verification */}
      <AuthModal
        isOpen={authModalOpen}
        onClose={() => setAuthModalOpen(false)}
        onSelectUser={handleSelectUser}
        currentUser={currentUser}
        availableUsers={availableUsers}
      />

      {/* Supabase Schema & Telemetry Modal */}
      <SupabaseModal
        isOpen={supabaseModalOpen}
        onClose={() => setSupabaseModalOpen(false)}
        isDbLive={isDbLive}
      />

    </div>
  );
}

export default App;
