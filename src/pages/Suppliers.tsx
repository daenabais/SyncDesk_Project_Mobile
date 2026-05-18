import React, { useState, useEffect } from 'react';
import { Truck, Plus, Mail, Phone, Trash2 } from 'lucide-react';

export default function Suppliers() {
  const [items, setItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [formData, setFormData] = useState({ name: '', contact_info: '', email: '' });

  useEffect(() => { fetchItems(); }, []);

  const fetchItems = async () => {
    try {
      const res = await fetch('/api/suppliers');
      setItems(await res.json());
    } finally { setLoading(false); }
  };

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/suppliers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });
      if (res.ok) {
        setFormData({ name: '', contact_info: '', email: '' });
        fetchItems();
      }
    } catch (err) { console.error(err); }
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Suppliers</h1>
        <p className="text-sm text-slate-500">Manage your product vendors and contact detail.</p>
      </div>

      <div className="grid lg:grid-cols-3 gap-8">
        <div className="lg:col-span-1">
          <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm sticky top-8">
             <div className="flex items-center gap-2 mb-6 text-blue-600">
               <Plus className="w-5 h-5 font-bold" />
               <h2 className="font-bold">Add Supplier</h2>
             </div>
             <form onSubmit={handleAdd} className="space-y-4">
                <div className="space-y-1.5">
                   <label className="text-xs font-bold text-slate-500 uppercase tracking-wider ml-1">Name</label>
                   <input required type="text" className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm" placeholder="Global Tech Inc." value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} />
                </div>
                <div className="space-y-1.5">
                   <label className="text-xs font-bold text-slate-500 uppercase tracking-wider ml-1">Email</label>
                   <input type="email" className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm" placeholder="contact@global.com" value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} />
                </div>
                <div className="space-y-1.5">
                   <label className="text-xs font-bold text-slate-500 uppercase tracking-wider ml-1">Contact No.</label>
                   <input type="text" className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm" placeholder="+1 234 567 890" value={formData.contact_info} onChange={e => setFormData({...formData, contact_info: e.target.value})} />
                </div>
                <button type="submit" className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3.5 rounded-xl shadow-lg shadow-blue-100 transition-all active:scale-95">
                  Save Supplier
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
                 <Truck className="w-12 h-12 mx-auto text-slate-200 mb-4" />
                 <p className="text-slate-400 font-medium">No suppliers yet.</p>
               </div>
             ) : (
                items.map(item => (
                  <div key={item.id} className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 bg-blue-50 text-blue-600 rounded-xl flex items-center justify-center">
                        <Truck className="w-6 h-6" />
                      </div>
                      <div>
                        <h3 className="font-bold text-slate-900">{item.name}</h3>
                        <div className="flex items-center gap-4 mt-1 text-[11px] font-bold text-slate-400 tracking-wide uppercase">
                           <span className="flex items-center gap-1"><Mail className="w-3 h-3" /> {item.email || 'N/A'}</span>
                           <span className="flex items-center gap-1"><Phone className="w-3 h-3" /> {item.contact_info || 'N/A'}</span>
                        </div>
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
