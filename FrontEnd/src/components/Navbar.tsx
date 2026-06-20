import React from 'react';
import { useAuth } from '../hooks/useAuth';
import { Shield, Menu, User } from 'lucide-react';

interface NavbarProps {
  onToggleSidebar: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ onToggleSidebar }) => {
  const { username, role } = useAuth();

  return (
    <header className="fixed top-0 left-0 right-0 h-16 bg-[#090d16]/95 backdrop-blur-md border-b border-slate-800 z-30 px-4 flex items-center justify-between">
      <div className="flex items-center gap-3">
        <button
          onClick={onToggleSidebar}
          className="p-2 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800/50 md:hidden"
        >
          <Menu className="w-6 h-6" />
        </button>
        <div className="flex items-center gap-2 text-emerald-400 font-bold text-lg select-none">
          <Shield className="w-6 h-6 fill-emerald-500/20" />
          <span className="tracking-tight">SmartScam<span className="text-white">Detect</span></span>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <div className="flex items-center gap-2 border border-slate-800 bg-slate-900/40 px-3 py-1.5 rounded-full text-sm">
          <User className="w-4 h-4 text-slate-400" />
          <span className="font-semibold text-slate-200">{username}</span>
          <span className={`text-xs px-2 py-0.5 rounded-full font-bold select-none ${
            role === 'ADMIN' 
              ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30' 
              : 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
          }`}>
            {role}
          </span>
        </div>
      </div>
    </header>
  );
};
