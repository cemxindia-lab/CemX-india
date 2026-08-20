import React, { useState } from 'react';
import { 
  Building2, 
  Lock, 
  User, 
  X, 
  Check, 
  ArrowRight,
  ShieldCheck,
  AlertCircle,
  Eye,
  EyeOff
} from 'lucide-react';
import { UserProfile } from '../types';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectUser: (user: UserProfile) => void;
  currentUser: UserProfile | null;
  availableUsers: UserProfile[];
}

export const AuthModal: React.FC<AuthModalProps> = ({
  isOpen,
  onClose,
  onSelectUser,
  currentUser,
  availableUsers
}) => {
  const [identifier, setIdentifier] = useState('Shreesha');
  const [password, setPassword] = useState('Shreesha123');
  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    const cleanId = identifier.trim().toLowerCase();
    const cleanPass = password.trim();

    if (!cleanId) {
      setErrorMsg('Please enter a username or email.');
      return;
    }

    if (!cleanPass) {
      setErrorMsg('Please enter your password.');
      return;
    }

    // Match against available users
    const matchedUser = availableUsers.find(u => 
      u.name.toLowerCase() === cleanId || 
      u.email.toLowerCase() === cleanId ||
      (cleanId === 'shreesha' && u.role === 'Super Admin')
    );

    if (!matchedUser) {
      setErrorMsg('User not found. Please check your username or ask an Admin to create an account.');
      return;
    }

    const expectedPassword = matchedUser.password || 'Shreesha123';
    if (cleanPass !== expectedPassword) {
      setErrorMsg('Incorrect password. Please try again.');
      return;
    }

    // Success
    onSelectUser(matchedUser);
    onClose();
  };

  const handleQuickSelect = (u: UserProfile) => {
    setIdentifier(u.name);
    setPassword(u.password || 'Shreesha123');
    setErrorMsg(null);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-150">
      <div className="bg-white border border-slate-200 rounded-2xl w-full max-w-md overflow-hidden shadow-2xl">
        
        {/* Header */}
        <div className="p-5 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[#0F6A3D] flex items-center justify-center text-white font-bold shadow-sm">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-black text-slate-900">CEMX INDIA Authentication</h3>
              <p className="text-xs text-slate-500">Sign in with Admin Credentials</p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-200/50 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-4">

          {/* Error Banner */}
          {errorMsg && (
            <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-rose-700 text-xs font-bold flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-rose-600 flex-shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleLogin} className="space-y-3.5 text-xs">
            <div>
              <label className="block text-slate-700 font-bold mb-1">
                Username or Email
              </label>
              <div className="relative">
                <User className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
                <input
                  type="text"
                  required
                  placeholder="e.g. Shreesha or email"
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  className="w-full h-10 pl-9 pr-3 rounded-xl bg-slate-50 border border-slate-300 text-slate-900 text-xs font-bold focus:bg-white focus:border-[#0F6A3D] focus:outline-none"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="block text-slate-700 font-bold">
                  Password
                </label>
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="text-[11px] text-slate-500 hover:text-slate-800 flex items-center gap-1 cursor-pointer"
                >
                  {showPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                  {showPassword ? 'Hide' : 'Show'}
                </button>
              </div>
              <div className="relative">
                <Lock className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full h-10 pl-9 pr-3 rounded-xl bg-slate-50 border border-slate-300 text-slate-900 text-xs font-bold focus:bg-white focus:border-[#0F6A3D] focus:outline-none"
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full h-10 rounded-xl bg-[#0F6A3D] hover:bg-[#0D5C34] text-white font-bold text-xs transition-all flex items-center justify-center gap-2 shadow-sm mt-4 cursor-pointer"
            >
              <span>Sign In as {identifier || 'User'}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </form>

          {/* Quick Credential Hint / Account Card */}
          <div className="pt-3 border-t border-slate-100">
            <div className="text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-2">
              Registered Accounts ({availableUsers.length})
            </div>

            <div className="space-y-1.5 max-h-36 overflow-y-auto pr-1">
              {availableUsers.map((u) => {
                const isCurrent = currentUser?.id === u.id;
                return (
                  <div
                    key={u.id}
                    onClick={() => handleQuickSelect(u)}
                    className={`p-2.5 rounded-xl border text-xs flex items-center justify-between cursor-pointer transition-all ${
                      isCurrent 
                        ? 'bg-emerald-50/70 border-emerald-300 text-slate-900' 
                        : 'bg-slate-50 hover:bg-slate-100 border-slate-200 text-slate-700'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <div className="w-6 h-6 rounded-lg bg-[#0F6A3D] text-white text-[10px] font-bold flex items-center justify-center">
                        {u.name.charAt(0)}
                      </div>
                      <div>
                        <span className="font-bold text-slate-900">{u.name}</span>
                        <span className="text-[10px] text-[#0F6A3D] font-bold ml-2">
                          ({u.role})
                        </span>
                      </div>
                    </div>

                    <span className="text-[10px] font-bold text-slate-400 hover:text-slate-700">
                      Select
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

        </div>

      </div>
    </div>
  );
};
