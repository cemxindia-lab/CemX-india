import React, { useState } from 'react';
import { 
  Building2, 
  Plus, 
  Edit3, 
  Trash2, 
  CheckCircle2,
  Check,
  UserPlus,
  Shield,
  ShieldCheck,
  Lock,
  User,
  Mail,
  KeyRound,
  AlertCircle
} from 'lucide-react';
import { Plant, UserProfile, UserRole } from '../types';

interface ManageStoreModuleProps {
  plants: Plant[];
  onSavePlant: (plant: Plant) => Promise<void>;
  onDeletePlant?: (plantId: string) => Promise<void>;
  currentUser: UserProfile | null;
  availableUsers: UserProfile[];
  onSaveUser: (user: UserProfile) => Promise<void>;
  onDeleteUser: (userId: string) => Promise<void>;
  onOpenAuthModal: () => void;
}

export const ManageStoreModule: React.FC<ManageStoreModuleProps> = ({
  plants,
  onSavePlant,
  onDeletePlant,
  currentUser,
  availableUsers,
  onSaveUser,
  onDeleteUser,
  onOpenAuthModal
}) => {
  const isAdmin = currentUser?.role === 'Super Admin' || currentUser?.role === 'Admin';

  // Plant Editing State
  const [editingPlantId, setEditingPlantId] = useState<string | null>(null);
  const [editName, setEditName] = useState<string>('');
  const [isAddingNewPlant, setIsAddingNewPlant] = useState<boolean>(false);
  const [newPlantName, setNewPlantName] = useState<string>('');

  // User Management State
  const [isAddingUser, setIsAddingUser] = useState<boolean>(false);
  const [newUserName, setNewUserName] = useState<string>('');
  const [newUserEmail, setNewUserEmail] = useState<string>('');
  const [newUserPassword, setNewUserPassword] = useState<string>('');
  const [newUserRole, setNewUserRole] = useState<UserRole>('Viewer');

  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Start editing plant name
  const handleStartEdit = (plant: Plant) => {
    if (!isAdmin) {
      setErrorMsg('Access Restricted: Only Admin can edit plant details.');
      setTimeout(() => setErrorMsg(null), 3000);
      return;
    }
    setEditingPlantId(plant.id);
    setEditName(plant.name);
  };

  // Cancel edit
  const handleCancelEdit = () => {
    setEditingPlantId(null);
    setEditName('');
  };

  // Save edited plant name
  const handleSaveEdit = async (plant: Plant) => {
    if (!editName.trim()) return;
    const updated: Plant = {
      ...plant,
      name: editName.trim()
    };
    await onSavePlant(updated);
    setEditingPlantId(null);
    setEditName('');
    setSuccessMsg(`Plant name updated to "${updated.name}"`);
    setTimeout(() => setSuccessMsg(null), 3000);
  };

  // Save new plant
  const handleSaveNewPlant = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAdmin) {
      setErrorMsg('Access Restricted: Only Admin can add plants.');
      setTimeout(() => setErrorMsg(null), 3000);
      return;
    }
    if (!newPlantName.trim()) return;

    const newPlant: Plant = {
      id: `plant-${Date.now()}`,
      name: newPlantName.trim(),
      code: `CEMX-${Math.floor(100 + Math.random() * 900)}`,
      location: newPlantName.trim(),
      capacityM3Hr: 90,
      status: 'active',
      createdAt: new Date().toISOString().split('T')[0]
    };

    await onSavePlant(newPlant);
    setIsAddingNewPlant(false);
    setNewPlantName('');
    setSuccessMsg(`Added new plant "${newPlant.name}"`);
    setTimeout(() => setSuccessMsg(null), 3000);
  };

  // Add new user with password
  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAdmin) {
      setErrorMsg('Access Restricted: Only Admin can create users.');
      setTimeout(() => setErrorMsg(null), 3000);
      return;
    }

    if (!newUserName.trim() || !newUserPassword.trim()) {
      setErrorMsg('Name and password are required.');
      setTimeout(() => setErrorMsg(null), 3000);
      return;
    }

    const email = newUserEmail.trim() || `${newUserName.toLowerCase().replace(/\s+/g, '')}@cemxindia.com`;

    const newUser: UserProfile = {
      id: `usr-${Date.now()}`,
      name: newUserName.trim(),
      email: email,
      role: newUserRole,
      password: newUserPassword.trim()
    };

    await onSaveUser(newUser);
    setIsAddingUser(false);
    setNewUserName('');
    setNewUserEmail('');
    setNewUserPassword('');
    setNewUserRole('Viewer');
    setSuccessMsg(`Created user account for "${newUser.name}" with role ${newUser.role}`);
    setTimeout(() => setSuccessMsg(null), 3000);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      
      {/* Header Banner */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-[#0F6A3D] text-white flex items-center gap-1.5 shadow-sm">
              <Building2 className="w-3.5 h-3.5" /> Manage Store
            </span>
            <span className={`text-xs font-bold px-2 py-0.5 rounded-md ${isAdmin ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'}`}>
              {isAdmin ? '🛡️ Admin Access Active' : '🔒 Read-Only (Admin Login Required)'}
            </span>
          </div>
          <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight mt-1.5">
            Store & User Management
          </h1>
          <p className="text-xs sm:text-sm text-slate-600">
            Edit plant names and manage user accounts with passwords.
          </p>
        </div>

        {!isAdmin && (
          <button
            onClick={onOpenAuthModal}
            className="px-4 py-2.5 rounded-xl bg-[#0F6A3D] hover:bg-[#0D5C34] text-white text-xs font-bold flex items-center gap-2 shadow-sm transition-all cursor-pointer self-start sm:self-auto"
          >
            <KeyRound className="w-4 h-4" />
            Sign in as Admin
          </button>
        )}
      </div>

      {/* Notifications */}
      {successMsg && (
        <div className="p-3.5 bg-emerald-50 border border-emerald-300 rounded-xl text-[#0F6A3D] text-xs font-bold flex items-center gap-2 shadow-xs">
          <CheckCircle2 className="w-4 h-4 text-[#0F6A3D]" />
          {successMsg}
        </div>
      )}

      {errorMsg && (
        <div className="p-3.5 bg-rose-50 border border-rose-300 rounded-xl text-rose-700 text-xs font-bold flex items-center gap-2 shadow-xs">
          <AlertCircle className="w-4 h-4 text-rose-600" />
          {errorMsg}
        </div>
      )}

      {/* ---------------- SECTION 1: PLANT NAMES & EDIT OPTION ---------------- */}
      <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
        <div className="p-4 border-b border-slate-200 bg-slate-50 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Building2 className="w-4 h-4 text-[#0F6A3D]" />
            <h2 className="text-xs font-black uppercase tracking-wider text-slate-700">
              Plant Names ({plants.length} Plants)
            </h2>
          </div>
          {isAdmin && (
            <button
              onClick={() => {
                setIsAddingNewPlant(true);
                setNewPlantName('');
              }}
              className="px-3 py-1.5 rounded-xl bg-[#0F6A3D] hover:bg-[#0D5C34] text-white text-xs font-bold flex items-center gap-1.5 shadow-xs cursor-pointer transition-all"
            >
              <Plus className="w-3.5 h-3.5" />
              Add Plant
            </button>
          )}
        </div>

        {/* Add New Plant Form */}
        {isAddingNewPlant && (
          <form 
            onSubmit={handleSaveNewPlant}
            className="p-4 bg-emerald-50/50 border-b border-emerald-200 animate-in fade-in duration-150"
          >
            <h3 className="text-xs font-bold text-[#0F6A3D] mb-2">Add New Batching Plant Name</h3>
            <div className="flex flex-col sm:flex-row items-center gap-3">
              <input
                type="text"
                required
                autoFocus
                placeholder="Enter plant name (e.g. MYSORE KADAKOLA)"
                value={newPlantName}
                onChange={(e) => setNewPlantName(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl bg-white border border-slate-300 text-slate-900 text-xs font-bold focus:border-[#0F6A3D] focus:outline-none shadow-xs"
              />
              <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
                <button
                  type="button"
                  onClick={() => setIsAddingNewPlant(false)}
                  className="px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition-all cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-[#0F6A3D] hover:bg-[#0D5C34] text-white text-xs font-bold transition-all shadow-sm cursor-pointer whitespace-nowrap"
                >
                  Save Plant
                </button>
              </div>
            </div>
          </form>
        )}

        {/* Plants List */}
        <div className="divide-y divide-slate-100">
          {plants.map((plant, index) => {
            const isEditing = editingPlantId === plant.id;

            return (
              <div 
                key={plant.id}
                className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-slate-50/70 transition-colors"
              >
                {isEditing ? (
                  // Inline Edit Mode
                  <div className="flex-1 flex flex-col sm:flex-row items-center gap-3">
                    <div className="w-8 h-8 rounded-xl bg-emerald-100 text-[#0F6A3D] flex items-center justify-center font-mono font-black text-xs flex-shrink-0">
                      0{index + 1}
                    </div>
                    <input
                      type="text"
                      required
                      autoFocus
                      value={editName}
                      onChange={(e) => setEditName(e.target.value)}
                      className="w-full px-3.5 py-2 rounded-xl bg-white border-2 border-[#0F6A3D] text-slate-900 text-sm font-bold focus:outline-none shadow-xs"
                    />
                    <div className="flex items-center gap-2 self-end sm:self-center">
                      <button
                        onClick={() => handleSaveEdit(plant)}
                        className="px-3.5 py-2 rounded-xl bg-[#0F6A3D] hover:bg-[#0D5C34] text-white text-xs font-bold flex items-center gap-1.5 shadow-xs transition-all cursor-pointer whitespace-nowrap"
                      >
                        <Check className="w-3.5 h-3.5" />
                        Save
                      </button>
                      <button
                        onClick={handleCancelEdit}
                        className="px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition-all cursor-pointer"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                ) : (
                  // View Mode: Plant Name and Edit Option
                  <>
                    <div className="flex items-center gap-3.5">
                      <div className="w-8 h-8 rounded-xl bg-slate-100 border border-slate-200 text-slate-700 flex items-center justify-center font-mono font-bold text-xs flex-shrink-0">
                        0{index + 1}
                      </div>
                      <div>
                        <h3 className="text-base font-black text-slate-900">
                          {plant.name}
                        </h3>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 self-end sm:self-center">
                      <button
                        onClick={() => handleStartEdit(plant)}
                        className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold flex items-center gap-1.5 border border-slate-300 shadow-xs transition-all cursor-pointer"
                      >
                        <Edit3 className="w-3.5 h-3.5 text-[#0F6A3D]" />
                        Edit
                      </button>
                      {onDeletePlant && plants.length > 1 && isAdmin && (
                        <button
                          onClick={() => {
                            if (confirm(`Are you sure you want to delete "${plant.name}"?`)) {
                              onDeletePlant(plant.id);
                            }
                          }}
                          className="p-2 rounded-xl text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-all cursor-pointer"
                          title="Delete Plant"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* ---------------- SECTION 2: USER MANAGEMENT & PASSWORDS ---------------- */}
      <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
        <div className="p-4 border-b border-slate-200 bg-slate-50 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-[#0F6A3D]" />
            <h2 className="text-xs font-black uppercase tracking-wider text-slate-700">
              User Accounts & Passwords ({availableUsers.length} Users)
            </h2>
          </div>
          {isAdmin && (
            <button
              onClick={() => {
                setIsAddingUser(true);
                setNewUserName('');
                setNewUserEmail('');
                setNewUserPassword('');
                setNewUserRole('Viewer');
              }}
              className="px-3 py-1.5 rounded-xl bg-[#0F6A3D] hover:bg-[#0D5C34] text-white text-xs font-bold flex items-center gap-1.5 shadow-xs cursor-pointer transition-all"
            >
              <UserPlus className="w-3.5 h-3.5" />
              Add User
            </button>
          )}
        </div>

        {/* Add User Form */}
        {isAddingUser && (
          <form 
            onSubmit={handleCreateUser}
            className="p-5 bg-emerald-50/40 border-b border-emerald-200 space-y-3.5 animate-in fade-in duration-150"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold text-[#0F6A3D] flex items-center gap-1.5">
                <UserPlus className="w-4 h-4" /> Create New User with Password
              </h3>
              <button
                type="button"
                onClick={() => setIsAddingUser(false)}
                className="text-xs text-slate-500 hover:text-slate-800 font-bold"
              >
                Cancel
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div>
                <label className="block text-slate-700 font-bold mb-1">Full Name</label>
                <div className="relative">
                  <User className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
                  <input
                    type="text"
                    required
                    placeholder="e.g. Rahul Sharma"
                    value={newUserName}
                    onChange={(e) => setNewUserName(e.target.value)}
                    className="w-full h-9 pl-9 pr-3 rounded-xl bg-white border border-slate-300 text-slate-900 font-bold focus:border-[#0F6A3D] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-700 font-bold mb-1">Email / Username</label>
                <div className="relative">
                  <Mail className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
                  <input
                    type="text"
                    placeholder="e.g. rahul@cemxindia.com"
                    value={newUserEmail}
                    onChange={(e) => setNewUserEmail(e.target.value)}
                    className="w-full h-9 pl-9 pr-3 rounded-xl bg-white border border-slate-300 text-slate-900 font-bold focus:border-[#0F6A3D] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-700 font-bold mb-1">Password</label>
                <div className="relative">
                  <Lock className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
                  <input
                    type="text"
                    required
                    placeholder="Set user password"
                    value={newUserPassword}
                    onChange={(e) => setNewUserPassword(e.target.value)}
                    className="w-full h-9 pl-9 pr-3 rounded-xl bg-white border border-slate-300 text-slate-900 font-bold focus:border-[#0F6A3D] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-700 font-bold mb-1">Role / Permission</label>
                <select
                  value={newUserRole}
                  onChange={(e) => setNewUserRole(e.target.value as UserRole)}
                  className="w-full h-9 px-3 rounded-xl bg-white border border-slate-300 text-slate-900 font-bold focus:border-[#0F6A3D] focus:outline-none"
                >
                  <option value="Viewer">Viewer (Read-Only Data Access)</option>
                  <option value="Plant Manager">Plant Manager (Plant Operations)</option>
                  <option value="Admin">Admin (Full Data & Plant Access)</option>
                  <option value="Super Admin">Super Admin (All Permissions)</option>
                </select>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setIsAddingUser(false)}
                className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition-all cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-[#0F6A3D] hover:bg-[#0D5C34] text-white text-xs font-bold transition-all shadow-sm cursor-pointer"
              >
                Save User
              </button>
            </div>
          </form>
        )}

        {/* Users List Table */}
        <div className="divide-y divide-slate-100">
          {availableUsers.map((user) => {
            const isSuperAdmin = user.role === 'Super Admin';
            const isCurrentUser = currentUser?.id === user.id;

            return (
              <div
                key={user.id}
                className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-slate-50/70 transition-colors"
              >
                <div className="flex items-center gap-3.5">
                  <div className="w-9 h-9 rounded-xl bg-[#0F6A3D] text-white flex items-center justify-center font-bold text-sm shadow-sm flex-shrink-0">
                    {user.name.charAt(0)}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="text-sm font-black text-slate-900">
                        {user.name}
                      </h3>
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        isSuperAdmin 
                          ? 'bg-emerald-100 text-[#0F6A3D] border border-emerald-300' 
                          : user.role === 'Admin'
                          ? 'bg-blue-100 text-blue-800 border border-blue-200'
                          : 'bg-slate-100 text-slate-700 border border-slate-200'
                      }`}>
                        {user.role}
                      </span>
                      {isCurrentUser && (
                        <span className="text-[10px] text-slate-500 font-bold bg-slate-100 px-2 py-0.5 rounded">
                          (You)
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-slate-500 font-mono mt-0.5">
                      {user.email} • Password: <span className="font-bold text-slate-700">{user.password ? '••••••••' : 'Configured'}</span>
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 self-end sm:self-center">
                  {!isSuperAdmin && isAdmin && (
                    <button
                      onClick={() => {
                        if (confirm(`Remove user "${user.name}"?`)) {
                          onDeleteUser(user.id);
                        }
                      }}
                      className="px-3 py-1.5 rounded-xl bg-slate-50 hover:bg-rose-50 text-slate-500 hover:text-rose-600 text-xs font-bold border border-slate-200 transition-all cursor-pointer flex items-center gap-1"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      Remove
                    </button>
                  )}
                  {isSuperAdmin && (
                    <span className="text-[11px] font-bold text-emerald-700 flex items-center gap-1 bg-emerald-50 px-2.5 py-1 rounded-lg border border-emerald-200">
                      <Shield className="w-3.5 h-3.5" /> Primary Super Admin
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

    </div>
  );
};
