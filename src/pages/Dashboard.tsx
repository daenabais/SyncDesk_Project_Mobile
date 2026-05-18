import React, { useState, useEffect } from 'react';
import { 
  Package, 
  AlertTriangle, 
  AlertCircle, 
  Boxes, 
  History, 
  ArrowRight,
  TrendingDown
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { format } from 'date-fns';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface Stats {
  total_products: string;
  low_stock: string;
  critical: string;
  total_stock: string;
}

interface Log {
  id: number;
  product_name: string;
  sku: string;
  action_type: string;
  details: string;
  created_at: string;
}

export default function Dashboard({ user }: { user: any }) {
  const [stats, setStats] = useState<Stats | null>(null);
  const [lowStockProducts, setLowStockProducts] = useState<any[]>([]);
  const [recentLogs, setRecentLogs] = useState<Log[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 10000); // Polling for "sync"
    return () => clearInterval(interval);
  }, []);

  const fetchData = async () => {
    try {
      const [statsRes, productsRes, logsRes] = await Promise.all([
        fetch('/api/stats'),
        fetch('/api/products?low_only=true'),
        fetch('/api/logs?limit=8')
      ]);

      const statsData = await statsRes.json();
      const productsData = await productsRes.json();
      const logsData = await logsRes.json();

      setStats(statsData);
      setLowStockProducts(productsData.slice(0, 8));
      setRecentLogs(logsData);
    } catch (err) {
      console.error('Failed to fetch dashboard data:', err);
    } finally {
      setLoading(false);
    }
  };

  const statCards = [
    { label: 'Total Products', value: stats?.total_products || '0', icon: Package, color: 'text-blue-600', bg: 'bg-blue-50' },
    { label: 'Units in Stock', value: stats?.total_stock || '0', icon: Boxes, color: 'text-emerald-600', bg: 'bg-emerald-50' },
    { label: 'Low Stock Items', value: stats?.low_stock || '0', icon: AlertTriangle, color: 'text-orange-600', bg: 'bg-orange-50' },
    { label: 'Critical Stock', value: stats?.critical || '0', icon: AlertCircle, color: 'text-rose-600', bg: 'bg-rose-50' },
  ];

  if (loading && !stats) {
    return <div className="animate-pulse space-y-8">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[1,2,3,4].map(i => <div key={i} className="h-32 bg-white rounded-2xl border border-slate-200" />)}
      </div>
      <div className="h-96 bg-white rounded-2xl border border-slate-200" />
    </div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xs font-bold text-slate-400 uppercase tracking-[0.2em] mb-1">Overview</h2>
          <h1 className="text-3xl font-light text-slate-900 tracking-tight">System Status</h1>
        </div>
        <div className="text-right hidden sm:block">
           <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Last Sync</p>
           <p className="text-xs font-mono text-slate-900">JUST NOW</p>
        </div>
      </div>

      {stats && parseInt(stats.critical) > 0 && (
        <motion.div 
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-amber-50 border border-amber-200 rounded-xl p-4 flex items-center gap-4 text-amber-900 border-l-4 border-l-amber-500"
        >
          <div className="p-2 bg-amber-100 rounded-lg">
            <AlertCircle className="w-5 h-5" />
          </div>
          <div className="flex-1">
            <p className="text-xs font-bold uppercase tracking-wider">Critical Inventory Alert</p>
            <p className="text-sm opacity-80 mt-0.5">{stats.critical} products are below the safety threshold of 10 units.</p>
          </div>
          <Link to="/inventory" className="py-2 px-4 bg-amber-900 text-white text-[10px] font-bold uppercase tracking-widest rounded-lg hover:bg-black transition-colors">Resolve</Link>
        </motion.div>
      )}

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {statCards.map((stat, i) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className={cn(
              "bg-white p-6 rounded-xl border border-slate-200 shadow-sm relative overflow-hidden group hover:border-blue-200 transition-all",
              stat.label === 'Critical Stock' && parseInt(stat.value) > 0 && "border-l-4 border-l-rose-500"
            )}
          >
            <div className="flex items-center justify-between mb-4">
               <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{stat.label}</p>
               <stat.icon className={cn("w-4 h-4", stat.color)} />
            </div>
            <p className="text-4xl font-light text-slate-900 tracking-tighter">{stat.value}</p>
            
            {/* Geometric accent */}
            <div className="absolute -right-4 -bottom-4 w-16 h-16 border border-slate-50 rotate-45 group-hover:rotate-12 transition-transform opacity-50"></div>
          </motion.div>
        ))}
      </div>

      <div className="grid lg:grid-cols-5 gap-6">
        {/* Low Stock Table */}
        <motion.section 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="lg:col-span-3 bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden flex flex-col"
        >
          <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
            <div className="flex items-center gap-2">
              <TrendingDown className="w-4 h-4 text-slate-400" />
              <h2 className="font-bold text-slate-700 text-sm uppercase tracking-wide">Stock Warnings</h2>
            </div>
            <Link to="/inventory" className="text-[10px] font-bold text-blue-600 uppercase tracking-widest hover:text-blue-700 flex items-center gap-1 group">
              Records <ArrowRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
            </Link>
          </div>
          <div className="overflow-x-auto">
            {lowStockProducts.length === 0 ? (
              <div className="p-12 text-center">
                <p className="text-xs font-bold text-slate-300 uppercase tracking-widest">Inventory Healthy</p>
              </div>
            ) : (
              <table className="w-full text-left">
                <thead>
                  <tr className="bg-white border-b border-slate-100">
                    <th className="px-6 py-3 text-[10px] font-bold text-slate-400 uppercase tracking-[0.15em]">SKU</th>
                    <th className="px-6 py-3 text-[10px] font-bold text-slate-400 uppercase tracking-[0.15em]">Item</th>
                    <th className="px-6 py-3 text-[10px] font-bold text-slate-400 uppercase tracking-[0.15em]">Qty</th>
                    <th className="px-6 py-3 text-[10px] font-bold text-slate-400 uppercase tracking-[0.15em]">Min</th>
                  </tr>
                </thead>
                <tbody className="text-sm">
                  {lowStockProducts.map((p) => (
                    <tr key={p.id} className="border-b border-slate-50 hover:bg-slate-50 transition-colors">
                      <td className="px-6 py-4 font-mono text-[10px] text-slate-400">{p.sku}</td>
                      <td className="px-6 py-4 font-medium text-slate-900">{p.product_name}</td>
                      <td className="px-6 py-4">
                        <span className={cn(
                          "font-bold",
                          parseInt(p.stock) < 10 ? 'text-rose-600' : 'text-amber-600'
                        )}>
                          {p.stock}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-xs text-slate-400">{p.low_stock_threshold}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </motion.section>

        {/* Recent Activity */}
        <motion.section 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="lg:col-span-2 bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden flex flex-col"
        >
          <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
            <div className="flex items-center gap-2">
              <History className="w-4 h-4 text-slate-400" />
              <h2 className="font-bold text-slate-700 text-sm uppercase tracking-wide">Flow Log</h2>
            </div>
            <Link to="/logs" title="View Full logs" className="p-1 hover:bg-slate-200 rounded transition-colors text-slate-400">
               <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
          <div className="p-4 flex-1">
             {recentLogs.length === 0 ? (
              <div className="p-8 text-center">
                <p className="text-[10px] font-bold text-slate-300 uppercase tracking-widest">No Recent Logs</p>
              </div>
            ) : (
              <div className="space-y-4">
                {recentLogs.map((log) => (
                  <div key={log.id} className="flex gap-3 group">
                    <div className={cn(
                      "w-1 shrink-0 rounded-full",
                      log.action_type === 'alert' ? 'bg-rose-500' :
                      log.action_type === 'added' ? 'bg-emerald-500' :
                      log.action_type === 'deleted' ? 'bg-orange-500' :
                      'bg-blue-500'
                    )} />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between">
                        <p className="text-[9px] font-extrabold text-slate-400 uppercase tracking-widest">
                          {log.action_type}
                        </p>
                        <span className="text-[9px] font-mono text-slate-300">
                          {format(new Date(log.created_at), 'HH:mm')}
                        </span>
                      </div>
                      <p className="text-xs text-slate-600 truncate opacity-80 group-hover:opacity-100 transition-opacity">
                        {log.details}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </motion.section>
      </div>
    </div>
  );
}
