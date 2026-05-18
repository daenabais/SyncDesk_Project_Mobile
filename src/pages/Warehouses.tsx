import React, { useState, useEffect } from 'react';
import { Warehouse, Plus, MapPin, Trash2 } from 'lucide-react';

export default function Warehouses() {
  const [items, setItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [formData, setFormData] = useState({ name: '', address: '' });

  useEffect(() => { fetchItems(); }, []);

  const fetchItems = async () => {
    try {
      const res = await fetch('/api/warehouses');
      setItems(await res.json());
    } finally { setLoading(false); }
  };

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/warehouses', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });
      if (res.ok) {
        setFormData({ name: '', address: '' });
        fetchItems();
      }
    } catch (err) { console.error(err); }
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Warehouses</h1>
        <p className="text-sm text-slate-500">Track stock locations across buildings.</p>
      </div>

      <div className="grid lg:grid-cols-3 gap-8">
        <div className="lg:col-span-1">
          <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm sticky top-8">
             <div className="flex items-center gap-2 mb-6 text-blue-600">
               <Plus className="w-5 h-5 font-bold" />
               <h2 className="font-bold">Add Warehouse</h2>
             </div>
             <form onSubmit={handleAdd} className="space-y-4">
                <div className="space-y-1.5">
                   <label className="text-xs font-bold text-slate-500 uppercase tracking-wider ml-1">Warehouse Name</label>
                   <input required type="text" className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm" placeholder="Main HQ" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} />
                </div>
                <div className="space-y-1.5">
                   <label className="text-xs font-bold text-slate-500 uppercase tracking-wider ml-1">Address/Location</label>
                   <input type="text" className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm" placeholder="Building 4, Sector B" value={formData.address} onChange={e => setFormData({...formData, address: e.target.value})} />
                </div>
                <button type="submit" className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3.5 rounded-xl shadow-lg shadow-blue-100 transition-all active:scale-95">
                  Save Warehouse
                </button>
             </form>
          </div>
        </div>

        <div className="lg:col-span-2">
           <div className="grid gap-4">
             {loading ? (
                <div className="animate-pulse space-y-4 col-span-full">
                  {[1,2,3,4].map(i => <div key={i} className="h-20 bg-white rounded-2xl border border-slate-200" />)}
                </div>
             ) : items.length === 0 ? (
               <div className="bg-white rounded-3xl p-16 text-center border border-slate-200 col-span-full">
                 <Warehouse className="w-12 h-12 mx-auto text-slate-200 mb-4" />
                 <p className="text-slate-400 font-medium">No warehouses registered yet.</p>
               </div>
             ) : (
                items.map(item => (
                  <div key={item.id} className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 bg-indigo-50 text-indigo-600 rounded-xl flex items-center justify-center">
                        <Warehouse className="w-6 h-6" />
                      </div>
                      <div>
                        <h3 className="font-bold text-slate-900">{item.name}</h3>
                        <p className="flex items-center gap-1.5 text-xs text-slate-500 mt-1">
                          <MapPin className="w-3 h-3 text-slate-400" /> {item.address || 'No address provided'}
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                       <span className="text-[10px] font-bold bg-slate-100 text-slate-500 px-2 py-1 rounded-lg">
                         {item.product_count} PRODS
                       </span>
                    </div>
                  </div>
                ))
             )}
           </div>
        </div>
      </div>
    </div>
  );
}
