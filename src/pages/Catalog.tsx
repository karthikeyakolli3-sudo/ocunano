import React, { useEffect, useState } from 'react';
import { Loader2, Package } from 'lucide-react';
import { useOutletContext } from 'react-router-dom';
import { useStore } from '../lib/store';
import { api, type Product } from '../lib/api';
import { ProductBottle } from '../components/ProductBottle';
import { Reveal } from '../components/Reveal';

const formatPrice = (n: number) => `₹${n.toLocaleString('en-IN')}`;

export function Catalog() {
  const { user, addToCart } = useStore();
  const { setIsAuthOpen } = useOutletContext<{ setIsAuthOpen: (open: boolean) => void }>();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [stockFilter, setStockFilter] = useState<'all' | 'in-stock' | 'out-of-stock'>('all');

  useEffect(() => {
    api.products.list()
      .then(setProducts)
      .catch(() => setProducts([]))
      .finally(() => setLoading(false));
  }, []);

  const categories = Array.from(new Set(products.map(p => p.category)));

  const filtered = products.filter((p) => {
    const matchSearch = p.name.toLowerCase().includes(search.toLowerCase())
      || p.description.toLowerCase().includes(search.toLowerCase())
      || p.category.toLowerCase().includes(search.toLowerCase());
    const matchCategory = !category || p.category === category;
    const matchStock = stockFilter === 'all'
      || (stockFilter === 'in-stock' && p.stock > 0)
      || (stockFilter === 'out-of-stock' && p.stock <= 0);
    return matchSearch && matchCategory && matchStock;
  });

  return (
    <div className="max-w-7xl mx-auto px-6 py-16 space-y-16">
      <div className="text-center max-w-3xl mx-auto space-y-4">
        <h1 className="text-4xl lg:text-5xl font-extrabold tracking-tight">Clinical Catalog & Pricing</h1>
        <p className="text-slate-500 text-lg">Browse our patented ophthalmic formulations. Sign in to purchase or request clinical sample kits.</p>
      </div>

      <div className="max-w-4xl mx-auto">
        <div className="relative">
          <input
            type="text"
            placeholder="Search products by name, category..."
            className="w-full px-4 py-3 rounded-xl bg-slate-800 border border-slate-700/80 text-brand-sage placeholder-slate-500 focus:outline-none focus:border-brand-blue transition-colors"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div className="flex flex-wrap gap-2 mt-6">
          <button
            onClick={() => { setCategory(''); setStockFilter('all'); }}
            className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${!category && stockFilter === 'all' ? 'bg-brand-blue text-white' : 'bg-slate-800 text-slate-300 hover:bg-slate-700 border border-slate-700/80'}`}
          >
            All
          </button>
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => { setCategory(cat); setStockFilter('all'); }}
              className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${category === cat ? 'bg-brand-blue text-white' : 'bg-slate-800 text-slate-300 hover:bg-slate-700 border border-slate-700/80'}`}
            >
              {cat}
            </button>
          ))}
          <button
            onClick={() => setStockFilter('in-stock')}
            className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${stockFilter === 'in-stock' ? 'bg-brand-blue text-white' : 'bg-slate-800 text-slate-300 hover:bg-slate-700 border border-slate-700/80'}`}
          >
            In Stock
          </button>
          <button
            onClick={() => setStockFilter('out-of-stock')}
            className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${stockFilter === 'out-of-stock' ? 'bg-brand-blue text-white' : 'bg-slate-800 text-slate-300 hover:bg-slate-700 border border-slate-700/80'}`}
          >
            Out of Stock
          </button>
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center py-16">
          <Loader2 className="w-8 h-8 text-brand-blue animate-spin" />
        </div>
      ) : filtered.length === 0 ? (
        <p className="text-center text-slate-500">No products match your search.</p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {filtered.map((item, i) => {
            return (
              <Reveal key={item.id} delay={(i % 2) * 0.08}>
              <div className="p-8 rounded-3xl bg-slate-900/60 border border-slate-800 flex flex-col justify-between hover:border-brand-blue/50 transition-all h-full">
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold px-3 py-1 rounded-full bg-brand-blue/10 text-brand-cyan uppercase tracking-wider">{item.category}</span>
                    {item.discount_percent > 0 ? (
                      <span className="text-xs font-medium px-3 py-1 rounded-full bg-brand-blue/10 text-brand-cyan">{item.discount_percent}% OFF</span>
                    ) : (
                      <span className={`text-xs font-medium px-3 py-1 rounded-full ${item.stock > 0 ? 'bg-slate-800 text-slate-300' : 'bg-red-500/10 text-red-300'}`}>
                        {item.stock > 0 ? `In Stock (${item.stock})` : 'Out of Stock'}
                      </span>
                    )}
                  </div>
                  <div className="flex items-start gap-4">
                    <div className="w-28 h-32 shrink-0 relative">
                      <div className="absolute inset-4 rounded-full bg-brand-blue/15 blur-xl" />
                      <ProductBottle name={item.name} className="w-full h-full" />
                    </div>
                    <div>
                      <h3 className="text-2xl font-bold text-brand-sage">{item.name}</h3>
                      <p className="text-slate-500 text-sm leading-relaxed mt-1">{item.description}</p>
                      {item.dosage && (
                        <p className="text-xs text-slate-500 mt-2 flex items-center gap-1.5">
                          <Package className="w-3.5 h-3.5" /> {item.dosage}
                        </p>
                      )}
                    </div>
                  </div>
                </div>

                <div className="pt-8 mt-8 border-t border-slate-800/80 flex items-center justify-between">
                  <div>
                    <span className="text-xs text-slate-500 block">Retail Price</span>
                    <span className="text-3xl font-extrabold text-brand-sage">{formatPrice(item.price)}</span>
                    {item.discount_percent > 0 && (
                      <span className="text-sm text-slate-500 line-through ml-2">{formatPrice(item.mrp)}</span>
                    )}
                  </div>
                  <button
                    onClick={() => user ? addToCart(item.id, item.name, item.price) : setIsAuthOpen(true)}
                    disabled={item.stock <= 0}
                    className="px-6 py-3 rounded-xl bg-brand-blue hover:bg-brand-blue/90 text-white font-medium text-sm transition-all shadow-lg shadow-brand-blue/20 disabled:opacity-40 disabled:cursor-not-allowed"
                  >
                    {item.stock <= 0 ? 'Out of Stock' : (user ? 'Add to Cart' : 'Sign in to Purchase')}
                  </button>
                </div>
              </div>
              </Reveal>
            );
          })}
        </div>
      )}
    </div>
  );
}
