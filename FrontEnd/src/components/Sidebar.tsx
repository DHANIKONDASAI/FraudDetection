import React from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import {
  LayoutDashboard,
  Globe,
  MessageSquare,
  Briefcase,
  ShieldAlert,
  History,
  MessageCircle,
  Settings,
  LogOut
} from 'lucide-react';

interface SidebarProps {
  isOpen: boolean;
}

export const Sidebar: React.FC<SidebarProps> = ({ isOpen }) => {
  const { role, logout } = useAuth();

  const links = [
    { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard, roles: ['USER', 'ADMIN'] },
    { to: '/scan-url', label: 'URL Scanner', icon: Globe, roles: ['USER', 'ADMIN'] },
    { to: '/scan-message', label: 'Message Scanner', icon: MessageSquare, roles: ['USER', 'ADMIN'] },
    { to: '/fake-job', label: 'Job Scam Detector', icon: Briefcase, roles: ['USER', 'ADMIN'] },
    { to: '/reports', label: 'Threat Reports', icon: ShieldAlert, roles: ['USER', 'ADMIN'] },
    { to: '/history', label: 'Scan History', icon: History, roles: ['USER', 'ADMIN'] },
    { to: '/whatsapp-monitoring', label: 'WhatsApp Stream', icon: MessageCircle, roles: ['USER', 'ADMIN'] },
    { to: '/admin', label: 'Admin Panel', icon: Settings, roles: ['ADMIN'] },
  ];

  return (
    <aside
      className={`fixed top-16 bottom-0 left-0 z-20 w-64 bg-[#0f172a]/90 border-r border-slate-800 transition-transform duration-300 transform md:translate-x-0 ${
        isOpen ? 'translate-x-0' : '-translate-x-full'
      }`}
    >
      <div className="h-full flex flex-col justify-between p-4 overflow-y-auto">
        <nav className="space-y-1">
          {links.map((link) => {
            if (role && link.roles.includes(role)) {
              const Icon = link.icon;
              return (
                <NavLink
                  key={link.to}
                  to={link.to}
                  className={({ isActive }) =>
                    `flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 ${
                      isActive
                        ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                        : 'text-slate-400 hover:bg-slate-800/50 hover:text-white border border-transparent'
                    }`
                  }
                >
                  <Icon className="w-5 h-5" />
                  <span>{link.label}</span>
                </NavLink>
              );
            }
            return null;
          })}
        </nav>

        <div className="pt-4 border-t border-slate-800">
          <button
            onClick={logout}
            className="flex items-center gap-3 w-full px-4 py-3 rounded-xl text-sm font-medium text-red-400 hover:bg-red-500/10 hover:text-red-300 border border-transparent transition-all duration-200"
          >
            <LogOut className="w-5 h-5" />
            <span>Sign Out</span>
          </button>
        </div>
      </div>
    </aside>
  );
};
