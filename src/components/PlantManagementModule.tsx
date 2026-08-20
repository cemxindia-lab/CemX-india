import React, { useState } from 'react';
import { 
  Building2, 
  Plus, 
  Edit, 
  Trash2, 
  Power, 
  CheckCircle2, 
  XCircle, 
  MapPin, 
  Phone, 
  User, 
  Activity, 
  AlertTriangle,
  X,
  Save,
  Search,
  Layers
} from 'lucide-react';
import { Plant } from '../types';

interface PlantManagementModuleProps {
  plants: Plant[];
  onSavePlant: (plant: Plant) => Promise<void>;
  onDeletePlant: (plantId: string) => Promise<void>;
  onTogglePlantStatus: (plantId: string) => Promise<void>;
}

export const PlantManagementModule: React.FC<PlantManagementModuleProps> = ({
  plants,
  onSavePlant,
  onDeletePlant,
  onTogglePlantStatus
}) => {
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [editingPlant, setEditingPlant] = useState<Plant | null>(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  // Form fields
  const [formState, setFormState] = useState({
    id: '',
    name: '',
    code: '',
    location: '',
    status: 'active' as 'active' | 'inactive',
    capacityM3Hr: 90,
    contactPerson: '',
    phone: ''
  });

  // Filtered plants
  const filteredPlants = plants.filter(p => 
    p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    p.code.toLowerCase().includes(searchQuery.toLowerCase()) ||
    p.location.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const openCreateModal = () => {
    setEditingPlant(null);
    const plantNum = plants.length + 1;
    setFormState({
      id: `plant-${Date.now()}`,
      name: `Plant ${plantNum}`,
      code: `CEMX-PL0${plantNum}`,
      location: 'Industrial Zone, Karnataka',
      status: 'active',
      capacityM3Hr: 90,
      contactPerson: 'Operations Lead',
      phone: '+91 80 2345 6789'
    });
    setIsModalOpen(true);
  };

  const openEditModal = (plant: Plant) => {
    setEditingPlant(plant);
    setFormState({
      id: plant.id,
      name: plant.name,
      code: plant.code,
      location: plant.location,
      status: plant.status,
      capacityM3Hr: plant.capacityM3Hr || 90,
      contactPerson: plant.contactPerson || '',
      phone: plant.phone || ''
    });
    setIsModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      const plantToSave: Plant = {
        id: formState.id,
        name: formState.name,
        code: formState.code,
        location: formState.location,
        status: formState.status,
        capacityM3Hr: Number(formState.capacityM3Hr) || 90,
        contactPerson: formState.contactPerson,
        phone: formState.phone,
        createdAt: editingPlant?.createdAt || new Date().toISOString().split('T')[0]
      };
      await onSavePlant(plantToSave);
      setIsModalOpen(false);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleConfirmDelete = async (id: string) => {
    await onDeletePlant(id);
    setDeleteConfirmId(null);
  };

  return (
    <div className="space-y-6 pb-12">
      
      {/* Top Header */}
      <div className="glass-panel p-5 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-xl sm:text-2xl font-black text-white tracking-tight">
              Plant Management Directory
            </h2>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-[#0F6A3D] text-white">
              {plants.length} Units Configured
            </span>
          </div>
          <p className="text-xs sm:text-sm text-white/60 mt-1">
            Add new batching locations, update plant capacity, activate/deactivate facilities, or manage credentials.
          </p>
        </div>

        <button
          id="btn-add-plant"
          onClick={openCreateModal}
          className="px-4 py-2.5 rounded-xl bg-[#0F6A3D] hover:bg-[#12804A] text-white text-xs font-bold flex items-center gap-2 transition-all shadow-lg shadow-[#0F6A3D]/30"
        >
          <Plus className="w-4 h-4" />
          <span>Add New Plant</span>
        </button>
      </div>

      {/* Search & Filter Bar */}
      <div className="glass-panel p-4 rounded-2xl flex items-center justify-between gap-4">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3.5 top-3.5 w-4 h-4 text-white/40" />
          <input
            type="text"
            placeholder="Search plants by name, location, or code..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full h-11 pl-10 pr-4 rounded-xl glass-input text-xs font-medium text-white placeholder-white/40"
          />
        </div>

        <div className="text-xs text-white/50 font-mono hidden sm:block">
          Showing {filteredPlants.length} of {plants.length} facilities
        </div>
      </div>

      {/* Plants Grid List */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filteredPlants.map((plant) => {
          const isActive = plant.status === 'active';

          return (
            <div
              key={plant.id}
              className={`glass-panel p-5 rounded-2xl flex flex-col justify-between space-y-4 border transition-all ${
                isActive ? 'border-white/10 hover:border-[#0F6A3D]/50' : 'border-rose-500/20 opacity-80'
              }`}
            >
              <div>
                {/* Status and Code Row */}
                <div className="flex items-center justify-between">
                  <span className="px-2.5 py-1 rounded-lg text-xs font-mono font-bold bg-white/5 text-white/80 border border-white/10">
                    {plant.code}
                  </span>

                  {/* Status toggle pill button */}
                  <button
                    onClick={() => onTogglePlantStatus(plant.id)}
                    title={`Click to ${isActive ? 'Deactivate' : 'Activate'} plant`}
                    className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold transition-all ${
                      isActive 
                        ? 'bg-[#0F6A3D]/20 text-emerald-300 border border-[#0F6A3D]/50 hover:bg-[#0F6A3D]/30' 
                        : 'bg-rose-500/20 text-rose-300 border border-rose-500/30 hover:bg-rose-500/30'
                    }`}
                  >
                    <Power className="w-3 h-3" />
                    <span>{isActive ? 'Active' : 'Inactive'}</span>
                  </button>
                </div>

                {/* Plant Name and Location */}
                <h3 className="text-lg font-black text-white mt-3">{plant.name}</h3>
                <div className="flex items-start gap-1.5 text-xs text-white/60 mt-1">
                  <MapPin className="w-3.5 h-3.5 text-[#0F6A3D] flex-shrink-0 mt-0.5" />
                  <span className="line-clamp-2">{plant.location}</span>
                </div>
              </div>

              {/* Plant Specs */}
              <div className="p-3 rounded-xl bg-black/40 border border-white/5 space-y-2 text-xs">
                <div className="flex items-center justify-between">
                  <span className="text-white/50">Capacity:</span>
                  <span className="text-white font-bold font-mono">{plant.capacityM3Hr || 90} m³/hr</span>
                </div>
                {plant.contactPerson && (
                  <div className="flex items-center justify-between">
                    <span className="text-white/50">In-Charge:</span>
                    <span className="text-white/90 font-medium truncate max-w-[150px]">{plant.contactPerson}</span>
                  </div>
                )}
                {plant.phone && (
                  <div className="flex items-center justify-between">
                    <span className="text-white/50">Contact:</span>
                    <span className="text-[#0F6A3D] font-mono font-semibold">{plant.phone}</span>
                  </div>
                )}
              </div>

              {/* Card Actions: Edit, Delete, Activate */}
              <div className="flex items-center gap-2 pt-2 border-t border-white/10">
                <button
                  onClick={() => openEditModal(plant)}
                  className="flex-1 py-2 px-3 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-bold text-white flex items-center justify-center gap-1.5 transition-colors"
                >
                  <Edit className="w-3.5 h-3.5 text-[#0F6A3D]" />
                  <span>Edit Details</span>
                </button>

                {deleteConfirmId === plant.id ? (
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => handleConfirmDelete(plant.id)}
                      className="py-2 px-3 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold transition-colors"
                    >
                      Confirm
                    </button>
                    <button
                      onClick={() => setDeleteConfirmId(null)}
                      className="py-2 px-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ) : (
                  <button
                    onClick={() => setDeleteConfirmId(plant.id)}
                    className="p-2 rounded-xl text-white/40 hover:text-rose-400 hover:bg-rose-500/10 transition-colors"
                    title="Delete Plant"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>

            </div>
          );
        })}
      </div>

      {/* Add / Edit Plant Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-150">
          <div className="bg-[#161616] border border-white/10 rounded-2xl w-full max-w-lg overflow-hidden shadow-2xl">
            
            {/* Modal Header */}
            <div className="p-5 bg-black/40 border-b border-white/10 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-[#0F6A3D] flex items-center justify-center text-white font-bold">
                  <Building2 className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-white">
                    {editingPlant ? `Edit Plant: ${editingPlant.name}` : 'Add New Ready-Mix Batching Plant'}
                  </h3>
                  <p className="text-xs text-white/50">Configure location coordinates, code, and operational capacity</p>
                </div>
              </div>

              <button
                onClick={() => setIsModalOpen(false)}
                className="p-2 rounded-xl text-white/50 hover:text-white hover:bg-white/10 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit} className="p-6 space-y-4 text-xs">
              
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="block font-bold text-white/70 uppercase tracking-wider">
                    Plant Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={formState.name}
                    onChange={(e) => setFormState({ ...formState, name: e.target.value })}
                    placeholder="e.g. Mysore, Plant 7"
                    className="w-full h-10 px-3 rounded-xl glass-input text-white text-xs font-semibold"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="block font-bold text-white/70 uppercase tracking-wider">
                    Plant Code *
                  </label>
                  <input
                    type="text"
                    required
                    value={formState.code}
                    onChange={(e) => setFormState({ ...formState, code: e.target.value.toUpperCase() })}
                    placeholder="e.g. CEMX-MYS"
                    className="w-full h-10 px-3 rounded-xl glass-input text-white text-xs font-mono font-bold"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="block font-bold text-white/70 uppercase tracking-wider">
                  Location / Industrial Estate Address *
                </label>
                <input
                  type="text"
                  required
                  value={formState.location}
                  onChange={(e) => setFormState({ ...formState, location: e.target.value })}
                  placeholder="e.g. Hootagalli KIADB Industrial Area, Mysore"
                  className="w-full h-10 px-3 rounded-xl glass-input text-white text-xs"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="block font-bold text-white/70 uppercase tracking-wider">
                    Output Capacity (m³/hr)
                  </label>
                  <input
                    type="number"
                    min="30"
                    max="240"
                    value={formState.capacityM3Hr}
                    onChange={(e) => setFormState({ ...formState, capacityM3Hr: parseInt(e.target.value) || 90 })}
                    className="w-full h-10 px-3 rounded-xl glass-input text-white text-xs font-mono font-semibold"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="block font-bold text-white/70 uppercase tracking-wider">
                    Operational Status
                  </label>
                  <select
                    value={formState.status}
                    onChange={(e) => setFormState({ ...formState, status: e.target.value as any })}
                    className="w-full h-10 px-3 rounded-xl glass-input text-white text-xs font-bold"
                  >
                    <option value="active" className="bg-[#161616]">Active (Operational)</option>
                    <option value="inactive" className="bg-[#161616]">Inactive (Maintenance / Standby)</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="block font-bold text-white/70 uppercase tracking-wider">
                    Plant In-Charge / Manager
                  </label>
                  <input
                    type="text"
                    value={formState.contactPerson}
                    onChange={(e) => setFormState({ ...formState, contactPerson: e.target.value })}
                    placeholder="e.g. K. Venkatesh"
                    className="w-full h-10 px-3 rounded-xl glass-input text-white text-xs"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="block font-bold text-white/70 uppercase tracking-wider">
                    Contact Phone
                  </label>
                  <input
                    type="text"
                    value={formState.phone}
                    onChange={(e) => setFormState({ ...formState, phone: e.target.value })}
                    placeholder="e.g. +91 821 240 8891"
                    className="w-full h-10 px-3 rounded-xl glass-input text-white text-xs font-mono"
                  />
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center justify-end gap-3 pt-4 border-t border-white/10">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-white/70 hover:text-white hover:bg-white/10 transition-colors"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-5 py-2 rounded-xl bg-[#0F6A3D] hover:bg-[#12804A] text-white font-bold transition-all flex items-center gap-2 shadow-lg shadow-[#0F6A3D]/30"
                >
                  <Save className="w-4 h-4" />
                  <span>{isSubmitting ? 'Saving...' : editingPlant ? 'Update Plant' : 'Create Plant'}</span>
                </button>
              </div>

            </form>

          </div>
        </div>
      )}

    </div>
  );
};
