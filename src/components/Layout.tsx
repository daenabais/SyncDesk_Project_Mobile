import React from 'react';
import { NavLink, Link, useNavigate, Outlet } from 'react-router-dom';
import { 
  LayoutDashboard, 
  Package, 
  Tags, 
  Truck, 
  Warehouse, 
  History, 
  LogOut,
  Menu,
  X
} from 'lucide-react';
import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface LayoutProps {
  user: any;
  onLogout: () => void;
}

export default function Layout({ user, onLogout }: LayoutProps) {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const navigate = useNavigate();

  const menuItems = [
    { name: 'Dashboard', path: '/', icon: LayoutDashboard },
    { name: 'Inventory', path: '/inventory', icon: Package },
    { name: 'Categories', path: '/categories', icon: Tags },
    { name: 'Suppliers', path: '/suppliers', icon: Truck },
    { name: 'Warehouses', path: '/warehouses', icon: Warehouse },
    { name: 'Audit Logs', path: '/logs', icon: History },
  ];

  const handleLogout = () => {
    onLogout();
    navigate('/login');
  };

  return (
    <div className="flex flex-col min-h-screen bg-slate-50 text-slate-900 font-sans overflow-hidden">
      {/* Top Navigation Bar */}
      <header className="h-16 bg-white border-b border-slate-200 px-6 flex items-center justify-between shrink-0 sticky top-0 z-40">
        <div className="flex items-center gap-3">
          <Link to="/" className="flex items-center gap-3 group">
            <div className="w-8 h-8 bg-blue-600 rounded flex items-center justify-center transition-transform group-hover:rotate-12">
              <div className="w-4 h-4 border-2 border-white rotate-45"></div>
            </div>
            <h1 className="text-xl font-bold tracking-tight text-slate-800 uppercase">
              Sync<span className="text-blue-600">Desk</span>
            </h1>
          </Link>
        </div>
        
        <div className="flex items-center gap-6">
          <div className="hidden sm:flex items-center gap-2 px-3 py-1 bg-slate-50 rounded-full border border-slate-100">
            <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></div>
            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Supabase Connected</span>
          </div>
          
          <div className="flex items-center gap-3">
             <div className="hidden sm:block text-right">
                <p className="text-xs font-bold text-slate-900 leading-none">{user?.full_name}</p>
                <p className="text-[10px] text-slate-400 font-medium uppercase tracking-tight">{user?.email}</p>
             </div>
             <button 
                onClick={() => setIsMenuOpen(!isMenuOpen)}
                className="lg:hidden p-2 hover:bg-slate-100 rounded-lg"
              >
                <Menu className="w-6 h-6 text-slate-600" />
              </button>
             <div className="w-10 h-10 rounded-full bg-slate-100 border border-slate-200 flex items-center justify-center text-sm font-bold text-slate-600">
                {user?.full_name?.[0] || 'U'}
             </div>
          </div>
        </div>
      </header>

      <div className="flex-1 flex overflow-hidden lg:p-6 gap-6 relative">
        {/* Sidebar Navigation */}
        <aside className={cn(
          "bg-white border border-slate-200 lg:rounded-xl flex flex-col p-4 shadow-sm shrink-0 transition-all duration-300 z-50",
          "lg:w-64 lg:static fixed inset-y-0 left-0",
          isMenuOpen ? "translate-x-0 w-64 shadow-2xl" : "-translate-x-full lg:translate-x-0"
        )}>
          <div className="lg:hidden flex items-center justify-between mb-6 pb-4 border-b border-slate-100">
             <h2 className="font-bold uppercase tracking-widest text-xs text-slate-400">Navigation</h2>
             <button onClick={() => setIsMenuOpen(false)}><X className="w-5 h-5 text-slate-400" /></button>
          </div>

          <nav className="space-y-1">
            {menuItems.map((item) => (
              <NavLink
                key={item.path}
                to={item.path}
                onClick={() => setIsMenuOpen(false)}
                className={({ isActive }) => cn(
                  "flex items-center gap-3 px-3 py-2.5 rounded-lg font-medium transition-all group",
                  isActive 
                    ? "bg-blue-50 text-blue-700" 
                    : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                )}
              >
                <item.icon className={cn(
                  "w-5 h-5 border-2 rounded-sm p-0.5",
                  "group-[.active]:border-blue-700"
                )} />
                <span className="text-sm">{item.name}</span>
              </NavLink>
            ))}
          </nav>
          
          <div className="mt-auto space-y-4">
            <div className="p-4 bg-slate-900 rounded-lg text-white">
              <p className="text-[10px] uppercase tracking-widest text-slate-400 mb-1">Session Info</p>
              <p className="text-[10px] font-mono truncate opacity-60">ID: {user?.id?.slice(0, 16)}...</p>
              <div className="h-1 w-full bg-slate-800 mt-3 rounded-full overflow-hidden">
                <div className="h-full bg-blue-500 w-3/4"></div>
              </div>
            </div>

            <button 
              onClick={handleLogout}
              className="flex items-center gap-3 w-full px-3 py-2.5 text-rose-600 font-bold text-xs uppercase tracking-widest hover:bg-rose-50 rounded-lg transition-colors border border-transparent hover:border-rose-100"
            >
              <LogOut className="w-4 h-4" />
              Sign Out
            </button>
          </div>
        </aside>

        {/* Content Area */}
        <main className="flex-1 overflow-y-auto custom-scrollbar p-1">
          <div className="max-w-6xl mx-auto space-y-6">
            <Outlet />
          </div>
        </main>
      </div>

      {/* Footer */}
      <footer className="h-8 bg-slate-900 text-[10px] text-slate-500 px-6 flex items-center justify-between shrink-0 z-40">
        <div className="flex gap-4 uppercase tracking-widest font-bold">
          <span className="flex items-center gap-1.5"><div className="w-1 h-1 rounded-full bg-emerald-500"></div> Realtime: Active</span>
          <span className="opacity-50">DB: SUPABASE_CLOUD</span>
          <span className="opacity-50 hidden sm:inline">User Role: Administrator</span>
        </div>
        <div className="font-mono opacity-50 tracking-tighter">v2.4.0-stable</div>
      </footer>
    </div>
  );
}
