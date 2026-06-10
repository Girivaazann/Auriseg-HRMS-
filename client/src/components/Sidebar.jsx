import React from 'react';
import { 
  LayoutDashboard, 
  Users, 
  Clock, 
  Coffee, 
  Calendar, 
  CheckSquare, 
  BarChart3, 
  Settings, 
  User, 
  LogOut
} from 'lucide-react';
import companyLogo from '../assets/image.png';

export default function Sidebar({ currentTab, setCurrentTab, role, user, onLogout }) {
  const adminLinks = [
    { id: 'dashboard', name: 'Dashboard', icon: LayoutDashboard },
    { id: 'employees', name: 'Employees', icon: Users },
    { id: 'attendance', name: 'Attendance Logs', icon: Clock },
    { id: 'breaks', name: 'Break Feeds', icon: Coffee },
    { id: 'meetings', name: 'Meetings', icon: Calendar },
    { id: 'tasks', name: 'Task Board', icon: CheckSquare },
    { id: 'analytics', name: 'Analytics', icon: BarChart3 },
    { id: 'settings', name: 'System Settings', icon: Settings },
  ];

  const employeeLinks = [
    { id: 'dashboard', name: 'Dashboard', icon: LayoutDashboard },
    { id: 'attendance', name: 'My Attendance', icon: Clock },
    { id: 'tasks', name: 'My Tasks', icon: CheckSquare },
    { id: 'meetings', name: 'Meetings', icon: Calendar },
    { id: 'profile', name: 'Profile', icon: User },
  ];

  const leadLinks = [
    { id: 'dashboard', name: 'Dashboard', icon: LayoutDashboard },
    { id: 'tasks', name: 'Task Manager', icon: CheckSquare },
    { id: 'team', name: 'Team Performance', icon: Users },
    { id: 'profile', name: 'Profile', icon: User },
  ];

  const links = role === 'admin' ? adminLinks : role === 'lead' ? leadLinks : employeeLinks;

  return (
    <aside className="w-64 h-[calc(100vh-2rem)] sticky top-4 left-4 bg-white border border-slate-200/80 rounded-2xl flex flex-col p-4 mr-6 shrink-0 shadow-lg">
      {/* Branding */}
      <div className="flex items-center gap-3 px-3 py-4 border-b border-slate-100 mb-6">
        <img 
          src={companyLogo} 
          alt="Auriseg" 
          className="h-9 w-auto object-contain"
        />
        <div>
          <span className="text-xs text-orange-500 font-semibold uppercase tracking-wider">{role} Portal</span>
        </div>
      </div>

      {/* Nav Links */}
      <nav className="flex-1 space-y-1 overflow-y-auto pr-1">
        {links.map((link) => {
          const Icon = link.icon;
          const isActive = currentTab === link.id;
          return (
            <button
              key={link.id}
              onClick={() => setCurrentTab(link.id)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all-300 ${
                isActive 
                  ? 'bg-orange-500 text-white shadow-md shadow-orange-400/15' 
                  : 'text-slate-500 hover:text-orange-500 hover:bg-slate-50'
              }`}
            >
              <Icon size={18} className={isActive ? 'text-white' : 'text-slate-400'} />
              {link.name}
            </button>
          );
        })}
      </nav>

      {/* User Info & Logout */}
      <div className="border-t border-slate-100 pt-4 mt-4">
        <div className="flex items-center gap-3 px-2 mb-4">
          <img 
            src={user?.avatar || "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150"} 
            alt={user?.name} 
            className="w-10 h-10 rounded-full object-cover ring-2 ring-orange-500/20"
          />
          <div className="overflow-hidden">
            <h4 className="font-bold text-sm text-slate-800 truncate">{user?.name}</h4>
            <p className="text-xs text-slate-500 truncate">{user?.designation}</p>
          </div>
        </div>
        
        <button
          onClick={onLogout}
          className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold text-rose-600 hover:text-white hover:bg-rose-600 transition-all-300"
        >
          <LogOut size={18} />
          Logout
        </button>
      </div>
    </aside>
  );
}
