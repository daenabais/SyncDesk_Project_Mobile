import React, { useState, useEffect } from 'react';
import { 
  Plus, 
  Search, 
  Filter, 
  MoreVertical, 
  Edit2, 
  Trash2, 
  ChevronRight,
  ChevronDown,
  Warehouse,
  Truck,
  Check,
  X,
  Package
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export default function Inventory({ user }: { user: any }) {
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [lowOnly, setLowOnly] = useState(false);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingStockId, setEditingStockId] = useState<number | null>(null);
  const [newStockValue, setNewStockValue] = useState<number>(0);

  // Form states for new product
  const [formData, setFormData] = useState({
    product_name: '',
    category_id: '',
    warehouse_id: '',
    supplier_id: '',
    stock: 0,
    low_stock_threshold: 10
  });

  const [categories, setCategories] = useState<any[]>([]);
  const [warehouses, setWarehouses] = useState<any[]>([]);
  const [suppliers, setSuppliers] = useState<any[]>([]);

  useEffect(() => {
    fetchProducts();
    fetchMetadata();
  }, [search, lowOnly]);

  const fetchProducts = async () => {
    try {
      const res = await fetch(`/api/products?search=${search}&low_only=${lowOnly}`);
      const data = await res.json();
      setProducts(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const fetchMetadata = async () => {
    try {
      const [catRes, warRes, supRes] = await Promise.all([
        fetch('/api/categories'),
        fetch('/api/warehouses'),
        fetch('/api/suppliers')
      ]);
      setCategories(await catRes.json());
      setWarehouses(await warRes.json());
      setSuppliers(await supRes.json());
    } catch (err) {
      console.error(err);
    }
  };

  const handleAddProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/products', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...formData, username: user.full_name })
      });
      if (res.ok) {
        setIsAddModalOpen(false);
        setFormData({
          product_name: '',
          category_id: '',
          warehouse_id: '',
          supplier_id: '',
          stock: 0,
          low_stock_threshold: 10
        });
        fetchProducts();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleUpdateStock = async (id: number, old_stock: number) => {
    try {
      const res = await fetch(`/api/products/${id}/stock`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ stock: newStockValue, old_stock, username: user.full_name })
      });
      if (res.ok) {
        setEditingStockId(null);
        fetchProducts();
        
        // Push notification simulation if stock went low
        const product = products.find(p => p.id === id);
        if (newStockValue <= product.low_stock_threshold && old_stock > product.low_stock_threshold) {
          if ('Notification' in window && Notification.permission === 'granted') {
            new Notification('SyncDesk Alert', {
              body: `Stock for ${product.product_name} is now low (${newStockValue})`,
              icon: '/vite.svg'
            });
          }
        }
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteProduct = async (id: number, sku: string) => {
    if (!confirm('Are you sure you want to delete this product?')) return;
    try {
      const res = await fetch(`/api/products/${id}`, {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: user.full_name, sku })
      });
      if (res.ok) fetchProducts();
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="space-y-6 pb-20 lg:pb-0">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
           <h2 className="text-xs font-bold text-slate-400 uppercase tracking-[0.2em] mb-1">Stock Control</h2>
           <h1 className="text-3xl font-light text-slate-900 tracking-tight">Inventory</h1>
        </div>
        <button 
          onClick={() => setIsAddModalOpen(true)}
          className="bg-blue-600 hover:bg-blue-700 text-white font-bold px-5 py-2.5 rounded-xl flex items-center justify-center gap-2 transition-all shadow-sm active:scale-95 text-xs uppercase tracking-widest"
        >
          <Plus className="w-4 h-4" />
          Add Item
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-col md:flex-row gap-4">
        <div className="relative flex-1 group">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 group-focus-within:text-blue-500 transition-colors" />
          <input 
            type="text" 
            placeholder="FILTER BY SKU, NAME, OR SUPPLIER..."
            className="w-full bg-white border border-slate-200 rounded-xl pl-12 pr-4 py-3.5 text-[10px] font-bold uppercase tracking-widest focus:ring-4 focus:ring-blue-100 focus:border-blue-500 transition-all outline-none"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <button 
          onClick={() => setLowOnly(!lowOnly)}
          className={cn(
            "px-6 py-3.5 rounded-xl border flex items-center justify-center gap-3 text-[10px] font-bold uppercase tracking-widest transition-all active:scale-95",
            lowOnly 
              ? "bg-amber-100 border-amber-200 text-amber-700" 
              : "bg-white border-slate-200 text-slate-600 hover:border-slate-300"
          )}
        >
          <Filter className="w-4 h-4" />
          Below Threshold
        </button>
      </div>

      {/* Main Inventory Card */}
      <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden flex flex-col">
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
          <h2 className="font-bold text-slate-700 text-xs uppercase tracking-widest">Inventory Management</h2>
          <span className="text-[10px] font-mono text-slate-400">TOTAL: {products.length}</span>
        </div>

        {loading ? (
          <div className="animate-pulse space-y-px">
            {[1,2,3,4,5,6].map(i => <div key={i} className="h-16 bg-slate-50/50 border-b border-slate-100" />)}
          </div>
        ) : products.length === 0 ? (
          <div className="bg-white p-20 text-center">
            <Package className="w-12 h-12 mx-auto text-slate-100 mb-4" />
            <p className="text-[10px] font-bold text-slate-300 uppercase tracking-[0.2em]">Zero Records Found</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="bg-white border-b border-slate-100">
                  <th className="px-6 py-3 text-[10px] font-bold text-slate-400 uppercase tracking-widest">Product Details</th>
                  <th className="px-6 py-3 text-[10px] font-bold text-slate-400 uppercase tracking-widest">Location</th>
                  <th className="px-6 py-3 text-[10px] font-bold text-slate-400 uppercase tracking-widest">Stock Units</th>
                  <th className="px-6 py-3 text-[10px] font-bold text-slate-400 uppercase tracking-widest">Status</th>
                  <th className="px-6 py-3 text-[10px] font-bold text-slate-400 uppercase tracking-widest text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="text-sm">
                {products.map((p) => (
                  <tr key={p.id} className={cn(
                    "border-b border-slate-50 transition-colors group",
                    p.stock <= p.low_stock_threshold ? "bg-amber-50/30" : "hover:bg-slate-50/50"
                  )}>
                    <td className="px-6 py-4">
                       <div className="flex flex-col">
                          <span className="font-mono text-[9px] text-slate-400 leading-none mb-1">{p.sku}</span>
                          <span className="font-bold text-slate-900 group-hover:text-blue-600 transition-colors">{p.product_name}</span>
                       </div>
                    </td>
                    <td className="px-6 py-4">
                       <div className="flex items-center gap-1.5 text-xs text-slate-500 font-medium">
                          <Warehouse className="w-3 h-3 opacity-40" />
                          {p.warehouse_name || 'UNCATEGORIZED'}
                       </div>
                    </td>
                    <td className="px-6 py-4">
                      {editingStockId === p.id ? (
                        <div className="flex items-center gap-1 animate-in zoom-in-95 duration-200">
                          <input 
                            autoFocus
                            type="number" 
                            className="w-16 bg-white border border-slate-200 rounded px-2 py-1 text-xs font-bold outline-none ring-2 ring-blue-500/20"
                            value={newStockValue}
                            onChange={(e) => setNewStockValue(parseInt(e.target.value))}
                          />
                          <button onClick={() => handleUpdateStock(p.id, p.stock)} className="p-1.5 bg-blue-600 text-white rounded"><Check className="w-3.5 h-3.5" /></button>
                          <button onClick={() => setEditingStockId(null)} className="p-1.5 bg-slate-100 text-slate-400 rounded"><X className="w-3.5 h-3.5" /></button>
                        </div>
                      ) : (
                        <button 
                          onClick={() => { setEditingStockId(p.id); setNewStockValue(p.stock); }}
                          className={cn(
                            "font-bold text-lg tracking-tighter",
                            p.stock <= p.low_stock_threshold ? "text-amber-600" : "text-slate-900"
                          )}
                        >
                          {p.stock}
                        </button>
                      )}
                    </td>
                    <td className="px-6 py-4 text-[9px] font-black uppercase tracking-widest">
                       {p.stock <= p.low_stock_threshold ? (
                         <span className="px-2 py-1 bg-amber-100 text-amber-700 rounded">Alert</span>
                       ) : (
                         <span className="px-2 py-1 bg-emerald-100 text-emerald-700 rounded">Healthy</span>
                       )}
                    </td>
                    <td className="px-6 py-4 text-right">
                       <button 
                        onClick={() => handleDeleteProduct(p.id, p.sku)}
                        className="p-2 text-slate-300 hover:text-rose-500 hover:bg-rose-50 rounded transition-all opacity-0 group-hover:opacity-100"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add Product Modal Overlay */}
      <AnimatePresence>
        {isAddModalOpen && (
          <>
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsAddModalOpen(false)}
              className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-[60]"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.98 }}
              className="fixed inset-x-4 top-10 sm:inset-auto sm:top-1/2 sm:left-1/2 sm:-translate-x-1/2 sm:-translate-y-1/2 sm:w-full sm:max-w-md bg-white rounded-xl shadow-2xl z-[70] overflow-hidden"
            >
              <div className="bg-slate-50 px-8 py-5 border-b border-slate-200 flex items-center justify-between">
                <h2 className="text-xs font-black text-slate-400 uppercase tracking-widest">System Registry</h2>
                <button onClick={() => setIsAddModalOpen(false)} className="text-slate-300 hover:text-slate-500 transition-colors">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="p-8">
                <form onSubmit={handleAddProduct} className="space-y-6">
                  <div className="space-y-2">
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Asset Nomenclature</label>
                    <input 
                      required
                      type="text" 
                      className="w-full bg-slate-50 border border-slate-200 rounded-lg px-4 py-3 text-sm focus:ring-4 focus:ring-blue-100 transition-all outline-none"
                      placeholder="PRODUCT NAME"
                      value={formData.product_name}
                      onChange={(e) => setFormData({...formData, product_name: e.target.value})}
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4 pt-2">
                    <div className="space-y-2">
                      <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Initial Stock</label>
                      <input 
                        required
                        type="number" 
                        min="0"
                        className="w-full bg-slate-50 border border-slate-200 rounded-lg px-4 py-3 text-sm outline-none"
                        value={formData.stock}
                        onChange={(e) => setFormData({...formData, stock: parseInt(e.target.value)})}
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Threshold</label>
                      <input 
                        required
                        type="number" 
                        min="1"
                        className="w-full bg-slate-50 border border-slate-200 rounded-lg px-4 py-3 text-sm outline-none"
                        value={formData.low_stock_threshold}
                        onChange={(e) => setFormData({...formData, low_stock_threshold: parseInt(e.target.value)})}
                      />
                    </div>
                  </div>

                  <button 
                    type="submit"
                    className="w-full bg-slate-900 hover:bg-black text-white text-xs font-bold uppercase tracking-[0.2em] py-4 rounded-lg shadow-xl transition-all active:scale-98"
                  >
                    Commit to Registry
                  </button>
                </form>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
