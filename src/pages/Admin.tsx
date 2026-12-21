import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Package, ShoppingBag, Users, IndianRupee, AlertTriangle, Plus,
  Pencil, Trash2, Loader2, RefreshCw, X, Save
} from 'lucide-react';
import { api, type Product, type Order } from '../lib/api';
import { useStore } from '../lib/store';

const fmt = (n: number) => `₹${n.toLocaleString('en-IN')}`;

type Tab = 'dashboard' | 'products' | 'orders' | 'customers';

type Stats = {
  customers: number; orders: number; revenue: number;
  products: number; lowStock: number;
};

type Customer = {
  id: number; name: string; email: string;
  order_count: number; total_spent: number; created_at: string;
};

const ORDER_STATUSES = ['pending', 'confirmed', 'shipped', 'delivered', 'cancelled'];

type ProductForm = {
  id?: number;
  name: string; category: string; description: string;
  mrp: string; price: string; stock: string;
  dosage: string; usage_instructions: string; image_url: string; active: boolean;
};

const emptyForm: ProductForm = {
  name: '', category: '', description: '',
  mrp: '', price: '', stock: '', dosage: '', usage_instructions: '', image_url: '', active: true,
};

export function Admin() {
  const { user } = useStore();
  const navigate = useNavigate();
  const [tab, setTab] = useState<Tab>('dashboard');
  const [stats, setStats] = useState<Stats | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState<ProductForm>(emptyForm);
  const [saving, setSaving] = useState(false);
  const [updatingId, setUpdatingId] = useState<number | null>(null);

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      const [s, p, o, c] = await Promise.all([
        api.admin.stats(), api.products.listAll(), api.admin.orders(), api.admin.customers()
      ]);
      setStats(s); setProducts(p); setOrders(o); setCustomers(c as Customer[]);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load admin data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user?.role !== 'admin') {
      navigate('/');
      return;
    }
    load();
  }, [user?.role]);

  const openNew = () => { setForm(emptyForm); setShowForm(true); };
  const openEdit = (p: Product) => {
    setForm({
      id: p.id, name: p.name, category: p.category, description: p.description,
      mrp: String(p.mrp), price: String(p.price), stock: String(p.stock),
      dosage: p.dosage, usage_instructions: p.usage_instructions,
      image_url: p.image_url, active: p.active
    });
    setShowForm(true);
  };

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const body = {
        name: form.name, category: form.category, description: form.description,
        mrp: Number(form.mrp), price: Number(form.price), stock: Number(form.stock),
        dosage: form.dosage, usage_instructions: form.usage_instructions,
        image_url: form.image_url, active: form.active
      };
      if (form.id) await api.products.update(form.id, body);
      else await api.products.create(body);
      setShowForm(false);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Save failed');
    } finally {
      setSaving(false);
    }
  };

  const toggleActive = async (p: Product) => {
    await api.products.update(p.id, { active: !p.active });
    await load();
  };

  const remove = async (p: Product) => {
    if (!window.confirm(`Delete "${p.name}"? This cannot be undone.`)) return;
    await api.products.remove(p.id);
    await load();
  };

  const updateOrderStatus = async (o: Order, status: string) => {
    setUpdatingId(o.id);
    try {
      await api.admin.updateOrderStatus(o.id, status);
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to update order status');
    } finally {
      setUpdatingId(null);
    }
  };

  const inputCls = "w-full bg-slate-800/50 border border-slate-700/80 rounded-xl px-4 py-2.5 text-brand-sage placeholder-slate-500 focus:outline-none focus:border-brand-blue transition-colors text-sm";
  const labelCls = "block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5";

  const tabs: { key: Tab; label: string; icon: React.ReactNode }[] = [
    { key: 'dashboard', label: 'Dashboard', icon: <RefreshCw className="w-4 h-4" /> },
    { key: 'products', label: 'Products', icon: <Package className="w-4 h-4" /> },
    { key: 'orders', label: 'Orders', icon: <ShoppingBag className="w-4 h-4" /> },
    { key: 'customers', label: 'Customers', icon: <Users className="w-4 h-4" /> },
  ];

  if (user?.role !== 'admin') return null;

  return (
    <div className="max-w-7xl mx-auto px-6 py-16">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-3xl font-extrabold tracking-tight">Admin Panel</h1>
        {tab === 'products' && (
          <button onClick={openNew} className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-brand-blue hover:bg-brand-blue/90 text-white text-sm font-semibold transition-colors">
            <Plus className="w-4 h-4" /> Add Product
          </button>
        )}
      </div>

      {error && (
        <div className="mb-6 px-4 py-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-300 text-sm flex items-center justify-between">
          <span>{error}</span>
          <button onClick={load} className="underline text-xs">Retry</button>
        </div>
      )}

      <div className="flex gap-2 mb-8 overflow-x-auto">
        {tabs.map((t) => (
          <button
            key={t.key}
            onClick={() => setTab(t.key)}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold transition-colors whitespace-nowrap ${
              tab === t.key ? 'bg-brand-blue text-white' : 'bg-slate-900/60 border border-slate-800 text-slate-500 hover:text-brand-sage'
            }`}
          >
            {t.icon} {t.label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="flex justify-center py-24"><Loader2 className="w-8 h-8 animate-spin text-brand-blue" /></div>
      ) : (
        <>
          {tab === 'dashboard' && stats && (
            <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
              {[
                { label: 'Customers', value: stats.customers, icon: <Users className="w-5 h-5" />, color: 'text-brand-blue' },
                { label: 'Orders', value: stats.orders, icon: <ShoppingBag className="w-5 h-5" />, color: 'text-emerald-400' },
                { label: 'Revenue', value: fmt(stats.revenue), icon: <IndianRupee className="w-5 h-5" />, color: 'text-amber-400' },
                { label: 'Products', value: stats.products, icon: <Package className="w-5 h-5" />, color: 'text-purple-400' },
                { label: 'Low Stock', value: stats.lowStock, icon: <AlertTriangle className="w-5 h-5" />, color: 'text-red-400' },
              ].map((s) => (
                <div key={s.label} className="p-6 rounded-3xl bg-slate-900/60 border border-slate-800">
                  <div className={`w-10 h-10 rounded-2xl bg-slate-800 flex items-center justify-center mb-4 ${s.color}`}>{s.icon}</div>
                  <div className="text-2xl font-extrabold">{s.value}</div>
                  <div className="text-xs text-slate-500 uppercase tracking-wider mt-1">{s.label}</div>
                </div>
              ))}
            </div>
          )}

          {tab === 'products' && (
            <div className="space-y-3">
              {products.map((p) => (
                <div key={p.id} className="p-5 rounded-2xl bg-slate-900/60 border border-slate-800 flex items-center gap-6">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-3">
                      <h3 className="font-bold truncate">{p.name}</h3>
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase ${
                        p.active ? 'bg-emerald-500/10 text-emerald-400' : 'bg-slate-500/10 text-slate-400'
                      }`}>{p.active ? 'Active' : 'Inactive'}</span>
                    </div>
                    <p className="text-sm text-slate-400 truncate mt-1">{p.category} · {p.dosage}</p>
                    <p className="text-xs text-slate-500 mt-1">Stock: {p.stock}</p>
                  </div>
                  <div className="text-right">
                    <div className="font-bold">{fmt(p.price)}</div>
                    <div className="text-xs text-slate-500 line-through">{fmt(p.mrp)}</div>
                    <div className="text-[10px] text-emerald-400 font-semibold">{p.discount_percent}% off</div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button onClick={() => toggleActive(p)} className="p-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 transition-colors" title="Toggle active">
                      <RefreshCw className="w-4 h-4" />
                    </button>
                    <button onClick={() => openEdit(p)} className="p-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 transition-colors" title="Edit">
                      <Pencil className="w-4 h-4" />
                    </button>
                    <button onClick={() => remove(p)} className="p-2.5 rounded-xl bg-red-500/10 hover:bg-red-500/20 text-red-400 transition-colors" title="Delete">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {tab === 'orders' && (
            <div className="space-y-3">
              {orders.length === 0 && <p className="text-slate-500 py-12 text-center">No orders yet.</p>}
              {orders.map((o) => (
                <div key={o.id} className="p-5 rounded-2xl bg-slate-900/60 border border-slate-800">
                  <div className="flex items-center justify-between flex-wrap gap-3">
                    <div>
                      <div className="font-bold">{o.order_number}</div>
                      <div className="text-xs text-slate-500 mt-0.5">
                        {new Date(o.created_at).toLocaleString()} · {o.shipping_name} · {o.shipping_email}
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase ${
                        o.payment_status === 'paid' ? 'bg-emerald-500/10 text-emerald-400' : 'bg-amber-500/10 text-amber-400'
                      }`}>{o.payment_status}</span>
                      <span className="font-bold">{fmt(o.total)}</span>
                      <div className="flex items-center gap-1.5">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Status</span>
                        <select
                          value={o.status}
                          disabled={updatingId === o.id}
                          onChange={(e) => updateOrderStatus(o, e.target.value)}
                          className="bg-slate-800 border border-slate-700/80 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-brand-sage focus:outline-none focus:border-brand-blue transition-colors disabled:opacity-50"
                        >
                          {ORDER_STATUSES.map((s) => (
                            <option key={s} value={s}>{s}</option>
                          ))}
                        </select>
                        {updatingId === o.id && <Loader2 className="w-3.5 h-3.5 animate-spin text-brand-blue" />}
                      </div>
                    </div>
                  </div>
                  <div className="mt-3 space-y-1 text-sm text-slate-400">
                    {o.items.map((it) => (
                      <div key={`${o.id}-${it.product_id}`} className="flex justify-between">
                        <span>{it.product_name} × {it.quantity}</span>
                        <span>{fmt(it.price * it.quantity)}</span>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}

          {tab === 'customers' && (
            <div className="overflow-x-auto rounded-2xl border border-slate-800">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-left text-slate-500 uppercase text-xs border-b border-slate-800">
                    <th className="px-5 py-3">Customer</th>
                    <th className="px-5 py-3">Email</th>
                    <th className="px-5 py-3">Orders</th>
                    <th className="px-5 py-3">Total Spent</th>
                    <th className="px-5 py-3">Joined</th>
                  </tr>
                </thead>
                <tbody>
                  {customers.map((c) => (
                    <tr key={c.id} className="border-b border-slate-800/50">
                      <td className="px-5 py-3 font-medium">{c.name}</td>
                      <td className="px-5 py-3 text-slate-400">{c.email}</td>
                      <td className="px-5 py-3">{c.order_count}</td>
                      <td className="px-5 py-3 font-semibold">{fmt(c.total_spent)}</td>
                      <td className="px-5 py-3 text-slate-400">{new Date(c.created_at).toLocaleDateString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}

      {showForm && (
        <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-6 overflow-y-auto">
          <form onSubmit={save} className="w-full max-w-2xl bg-slate-950 border border-slate-800 rounded-3xl p-8 space-y-5 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold">{form.id ? 'Edit Product' : 'Add Product'}</h2>
              <button type="button" onClick={() => setShowForm(false)} className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <label className={labelCls}>Name</label>
                <input className={inputCls} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
              </div>
              <div>
                <label className={labelCls}>Category</label>
                <input className={inputCls} value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} placeholder="Dry Eye / Hydration" required />
              </div>
              <div className="sm:col-span-2">
                <label className={labelCls}>Description</label>
                <textarea className={inputCls} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} rows={2} required />
              </div>
              <div>
                <label className={labelCls}>MRP (₹)</label>
                <input type="number" min="0" className={inputCls} value={form.mrp} onChange={(e) => setForm({ ...form, mrp: e.target.value })} required />
              </div>
              <div>
                <label className={labelCls}>Selling Price (₹)</label>
                <input type="number" min="0" className={inputCls} value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} required />
              </div>
              <div>
                <label className={labelCls}>Stock</label>
                <input type="number" min="0" className={inputCls} value={form.stock} onChange={(e) => setForm({ ...form, stock: e.target.value })} required />
              </div>
              <div>
                <label className={labelCls}>Dosage</label>
                <input className={inputCls} value={form.dosage} onChange={(e) => setForm({ ...form, dosage: e.target.value })} placeholder="e.g. 1 drop, 3x daily" required />
              </div>
              <div className="sm:col-span-2">
                <label className={labelCls}>Usage Instructions</label>
                <textarea className={inputCls} value={form.usage_instructions} onChange={(e) => setForm({ ...form, usage_instructions: e.target.value })} rows={2} />
              </div>
              <div className="sm:col-span-2">
                <label className={labelCls}>Image URL</label>
                <input className={inputCls} value={form.image_url} onChange={(e) => setForm({ ...form, image_url: e.target.value })} placeholder="https://…" />
              </div>
              <label className="flex items-center gap-3 text-sm">
                <input type="checkbox" checked={form.active} onChange={(e) => setForm({ ...form, active: e.target.checked })} className="w-4 h-4 accent-brand-blue" />
                Active (visible in store)
              </label>
            </div>
            <button type="submit" disabled={saving} className="w-full py-3 rounded-xl bg-brand-blue hover:bg-brand-blue/90 text-white font-semibold flex items-center justify-center gap-2 transition-colors disabled:opacity-60">
              {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
              {saving ? 'Saving…' : 'Save Product'}
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
