import React, { useState, useEffect } from 'react';
import { History, Search, Package, AlertCircle, Plus, Trash2, ArrowUpDown } from 'lucide-react';
import { motion } from 'motion/react';
import { format } from 'date-fns';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export default function Logs() {
  const [logs, setLogs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    fetchLogs();
  }, [search]);

  const fetchLogs = async () => {
    try {
      const res = await fetch(`/api/logs?search=${search}&limit=100`);
      const data = await res.json();
      setLogs(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
       <div>
        <h2 className="text-xs font-bold text-slate-400 uppercase tracking-[0.2em] mb-1">Audit Trail</h2>
        <h1 className="text-3xl font-light text-slate-900 tracking-tight">System Events</h1>
      </div>

      <div className="relative group">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 group-focus-within:text-blue-500 transition-colors" />
        <input 
          type="text" 
          placeholder="FILTER LOGS BY PRODUCT OR ACTION TYPE..."
          className="w-full bg-white border border-slate-200 rounded-xl pl-12 pr-4 py-3.5 text-[10px] font-bold uppercase tracking-widest focus:ring-4 focus:ring-blue-100 focus:border-blue-500 transition-all outline-none"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden flex flex-col">
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
          <h2 className="font-bold text-slate-700 text-xs uppercase tracking-widest">Event History</h2>
          <span className="text-[10px] font-mono text-slate-400">LOG_ENTRIES: {logs.length}</span>
        </div>

        {loading ? (
          <div className="animate-pulse space-y-px">
            {[1,2,3,4,5,6,7,8].map(i => <div key={i} className="h-16 bg-slate-50/50 border-b border-slate-100" />)}
          </div>
        ) : logs.length === 0 ? (
          <div className="p-20 text-center">
            <History className="w-12 h-12 mx-auto text-slate-100 mb-4" />
            <p className="text-[10px] font-bold text-slate-300 uppercase tracking-[0.2em]">Zero Events Found</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="bg-white border-b border-slate-100">
                  <th className="px-6 py-3 text-[10px] font-bold text-slate-400 uppercase tracking-widest">Timestamp</th>
                  <th className="px-6 py-3 text-[10px] font-bold text-slate-400 uppercase tracking-widest">Classification</th>
                  <th className="px-6 py-3 text-[10px] font-bold text-slate-400 uppercase tracking-widest">Operational Data</th>
                  <th className="px-6 py-3 text-[10px] font-bold text-slate-400 uppercase tracking-widest">Originator</th>
                </tr>
              </thead>
              <tbody className="text-sm">
                {logs.map((log) => (
                  <tr key={log.id} className="border-b border-slate-50 hover:bg-slate-50 transition-colors group">
                    <td className="px-6 py-4">
                      <p className="text-xs font-bold text-slate-900 leading-none">{format(new Date(log.created_at), 'MMM d, yyyy')}</p>
                      <p className="text-[10px] text-slate-400 font-mono mt-1">{format(new Date(log.created_at), 'HH:mm:ss')}</p>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                         <div className={cn(
                           "w-1 h-3 rounded-full",
                           log.action_type === 'alert' ? 'bg-rose-500' :
                           log.action_type === 'added' ? 'bg-emerald-500' :
                           log.action_type === 'deleted' ? 'bg-orange-500' :
                           'bg-blue-500'
                         )} />
                         <span className="text-[9px] font-black uppercase tracking-widest text-slate-500">
                           {log.action_type}
                         </span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                       <p className="text-xs font-bold text-slate-800">{log.product_name || 'SYSTEM'}</p>
                       <p className="text-[10px] text-slate-500 font-medium opacity-60 group-hover:opacity-100 transition-opacity">{log.details}</p>
                    </td>
                    <td className="px-6 py-4">
                      <span className="text-[10px] font-bold text-slate-400 uppercase px-2 py-1 bg-slate-50 border border-slate-100 rounded">
                         {log.username}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
