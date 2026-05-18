import React, { useState, useEffect } from 'react';
import { Tags, Plus, Trash2, Box, Info, X } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export default function Categories() {
  const [items, setItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');

  useEffect(() => {
    fetchItems();
  }, []);

  const fetchItems = async () => {
    try {
      const res = await fetch('/api/categories');
      setItems(await res.json());
    } finally {
      setLoading(false);
    }
  };

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    try {
      const res = await fetch('/api/categories', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, description })
      });
      if (res.ok) {
        setName('');
        setDescription('');
        fetchItems();
      }
    } catch (err) { console.error(err); }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xs font-bold text-slate-400 uppercase tracking-[0.2em] mb-1">Organization</h2>
        <h1 className="text-3xl font-light text-slate-900 tracking-tight">Categories</h1>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Form */}
        <div className="lg:col-span-1">
          <div className="bg-white p-8 rounded-xl border border-slate-200 shadow-sm sticky top-24">
             <div className="flex items-center gap-2 mb-8 text-blue-600">
               <div className="w-1.5 h-4 bg-blue-600 rounded-full"></div>
               <h2 className="text-xs font-bold uppercase tracking-widest text-slate-800">Add Category</h2>
             </div>
             <form onSubmit={handleAdd} className="space-y-6">
                <div className="space-y-2">
                   <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Label Name</label>
                   <input required type="text" className="w-full bg-slate-50 border border-slate-200 rounded-lg px-4 py-3 text-sm focus:ring-4 focus:ring-blue-100 outline-none transition-all" placeholder="E.G. ELECTRONICS" value={name} onChange={e => setName(e.target.value)} />
                </div>
                <div className="space-y-2">
                   <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Short Description</label>
                   <textarea className="w-full bg-slate-50 border border-slate-200 rounded-lg px-4 py-3 text-sm h-32 resize-none outline-none focus:ring-4 focus:ring-blue-100 transition-all font-medium" placeholder="BRIEF LOGISTICAL CONTEXT..." value={description} onChange={e => setDescription(e.target.value)} />
                </div>
                <button type="submit" className="w-full bg-slate-900 hover:bg-black text-white text-[10px] font-bold uppercase tracking-[0.2em] py-4 rounded-lg shadow-xl shadow-slate-200 transition-all active:scale-95">
                  Save Category
                </button>
             </form>
          </div>
        </div>

        {/* List */}
        <div className="lg:col-span-2">
          <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden flex flex-col min-h-[400px]">
             <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
               <h2 className="font-bold text-slate-700 text-xs uppercase tracking-widest">Active Categories</h2>
               <span className="text-[10px] font-mono text-slate-400">TOTAL: {items.length}</span>
             </div>

             {loading ? (
               <div className="p-20 text-center animate-pulse space-y-px">
                 {[1,2,3,4,5].map(i => <div key={i} className="h-16 bg-slate-50 rounded-xl" />)}
               </div>
             ) : items.length === 0 ? (
               <div className="p-20 flex-1 flex flex-col items-center justify-center text-center">
                 <Tags className="w-12 h-12 text-slate-100 mb-4" />
                 <p className="text-[10px] font-bold text-slate-300 uppercase tracking-widest">Zero Categories Defined</p>
               </div>
             ) : (
               <div className="divide-y divide-slate-50">
                 {items.map(item => (
                   <div key={item.id} className="p-6 flex items-start gap-6 hover:bg-slate-50/50 transition-colors group">
                     <div className="w-12 h-12 bg-slate-100 rounded-xl flex items-center justify-center text-slate-400 group-hover:text-blue-500 group-hover:bg-blue-50 transition-colors">
                       <Box className="w-6 h-6" />
                     </div>
                     <div className="flex-1">
                        <h3 className="font-bold text-slate-900 text-lg tracking-tight">{item.name}</h3>
                        <p className="text-xs text-slate-500 mt-1 font-medium leading-relaxed opacity-70">{item.description || 'Logistical definition pending.'}</p>
                        <div className="mt-4 flex items-center gap-3">
                           <span className="text-[9px] font-black text-blue-600 bg-blue-50 px-2 py-1 rounded border border-blue-50 tracking-widest uppercase">
                             {item.product_count} SKU ASSOCIATION
                           </span>
                        </div>
                     </div>
                   </div>
                 ))}
               </div>
             )}
          </div>
        </div>
      </div>
    </div>
  );
}
