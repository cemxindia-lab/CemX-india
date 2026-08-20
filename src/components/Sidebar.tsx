import React from 'react';
import { 
  LayoutDashboard, 
  Layers, 
  Building2, 
  FileText, 
  Settings, 
  Database,
  Truck,
  TrendingUp,
  BarChart3,
  Sliders
} from 'lucide-react';

export type NavModule = 'dashboard' | 'per-plant' | 'plant-mgmt' | 'reports' | 'settings';

interface SidebarProps {
  currentModule: NavModule;
  onSelectModule: (module: NavModule) => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  activePlantCount: number;
}

export const Sidebar: React.FC<SidebarProps> = ({
  currentModule,
  onSelectModule,
  mobileOpen,
  onCloseMobile,
  activePlantCount
}) => {
  const navItems: { id: NavModule; label: string; icon: any; badge?: string | number }[] = [
    {
      id: 'dashboard',
      label: 'Dashboard',
      icon: LayoutDashboard
    },
    {
      id: 'per-plant',
      label: 'Per Plant Stock',
      icon: Layers,
      badge: `${activePlantCount} Active`
    },
    {
      id: 'plant-mgmt',
      label: 'Plant Management',
      icon: Building2
    },
    {
      id: 'reports',
      label: 'Reports',
      icon: FileText
    },
    {
      id: 'settings',
      label: 'Settings & DB',
      icon: Settings
    }
  ];

  const handleNav = (id: NavModule) => {
    onSelectModule(id);
    onCloseMobile();
  };

  return (
    <>
      {/* Mobile Backdrop */}
      {mobileOpen && (
        <div 
          className="fixed inset-0 z-40 bg-black/80 backdrop-blur-sm lg:hidden"
          onClick={onCloseMobile}
        />
      )}

      {/* Sidebar Container */}
      <aside className={`
        fixed top-18 bottom-0 left-0 z-40 w-64 bg-[#111111] border-r border-white/10 flex flex-col justify-between p-4 transition-transform duration-300 lg:translate-x-0
        ${mobileOpen ? 'translate-x-0' : '-translate-x-full'}
        no-print
      `}>
        
        {/* Navigation Items List */}
        <div className="space-y-6">
          
          <div>
            <div className="text-[10px] font-bold uppercase tracking-widest text-white/40 px-3 mb-3">
              Stock Operations
            </div>
            
            <nav className="space-y-1.5">
              {navItems.map((item) => {
                const Icon = item.icon;
                const isActive = currentModule === item.id;
                return (
                  <button
                    key={item.id}
                    id={`nav-btn-${item.id}`}
                    onClick={() => handleNav(item.id)}
                    className={`
                      w-full flex items-center justify-between px-3.5 py-3 rounded-2xl text-xs font-bold transition-all
                      ${isActive 
                        ? 'bg-[#0F6A3D] text-white shadow-lg shadow-[#0F6A3D]/30 border border-[#0F6A3D]/80 translate-x-1' 
                        : 'text-white/70 hover:text-white hover:bg-white/[0.04] border border-transparent'}
                    `}
                  >
                    <div className="flex items-center gap-3">
                      <Icon className={`w-4 h-4 ${isActive ? 'text-white' : 'text-[#0F6A3D]'}`} />
                      <span>{item.label}</span>
                    </div>

                    {item.badge && (
                      <span className={`text-[10px] px-2 py-0.5 rounded-full font-mono font-bold ${
                        isActive ? 'bg-white/20 text-white' : 'bg-white/5 text-white/60'
                      }`}>
                        {item.badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </nav>
          </div>

          {/* Quick Materials Legend Mini-Box */}
          <div className="p-3.5 rounded-2xl bg-[#161616] border border-white/5 space-y-2.5">
            <div className="flex items-center justify-between text-[11px] font-bold text-white/80">
              <span>Tracked Materials</span>
              <span className="text-[10px] text-[#0F6A3D] font-mono">8 Types</span>
            </div>
            <div className="grid grid-cols-2 gap-1.5 text-[10px] text-white/60">
              <span className="truncate">• OPC 53</span>
              <span className="truncate">• GGBS</span>
              <span className="truncate">• Fly Ash</span>
              <span className="truncate">• 10MM Agg</span>
              <span className="truncate">• 20MM Agg</span>
              <span className="truncate">• CSS (Sand)</span>
              <span className="truncate">• Admixture</span>
              <span className="truncate">• Alcofort</span>
            </div>
          </div>

        </div>

        {/* Sidebar Footer: System Status */}
        <div className="pt-4 border-t border-white/10 text-[11px] text-white/50 space-y-1">
          <div className="flex items-center justify-between">
            <span className="font-semibold text-white/80">CEMX System</span>
            <span className="text-[#0F6A3D] font-bold font-mono">v3.4 Production</span>
          </div>
          <p className="text-[10px] text-white/40">
            Automated RMC Mass Balance
          </p>
        </div>

      </aside>
    </>
  );
};
