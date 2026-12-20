import React, { useEffect, useState } from 'react';
import { Droplet, Clock, Zap, Loader2, Package } from 'lucide-react';
import { useOutletContext } from 'react-router-dom';
import { useStore } from '../lib/store';
import { api, type Product } from '../lib/api';

const iconFor = (category: string) => {
  if (category.toLowerCase().includes('night') || category.toLowerCase().includes('sleep')) return Clock;
  if (category.toLowerCase().includes('digital') || category.toLowerCase().includes('blue')) return Zap;
  return Droplet;
};

const formatPrice = (n: number) => `₹${n.toLocaleString('en-IN')}`;

export function Catalog() {
  const { user, addToCart } = useStore();
  const { setIsAuthOpen } = useOutletContext<{ setIsAuthOpen: (open: boolean) => void }>();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.products.list()
      .then(setProducts)
      .catch(() => setProducts([]))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="max-w-7xl mx-auto px-6 py-16 space-y-16">
      <div className="text-center max-w-3xl mx-auto space-y-4">
        <h1 className="text-4xl lg:text-5xl font-extrabold tracking-tight">Clinical Catalog & Pricing</h1>
        <p className="text-slate-400 text-lg">Browse our patented ophthalmic formulations. Sign in to purchase or request clinical sample kits.</p>
      </div>

      {loading ? (
        <div className="flex justify-center py-16">
          <Loader2 className="w-8 h-8 text-brand-blue animate-spin" />
        </div>
      ) : products.length === 0 ? (
        <p className="text-center text-slate-400">No products available yet. Check back soon.</p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {products.map((item) => {
            const Icon = iconFor(item.category);
            return (
              <div key={item.id} className="p-8 rounded-3xl bg-slate-900/60 border border-slate-800 flex flex-col justify-between hover:border-brand-blue/50 transition-all">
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
                    <div className="w-12 h-12 rounded-xl bg-brand-blue/10 flex items-center justify-center text-brand-blue shrink-0">
                      <Icon className="w-6 h-6" />
                    </div>
                    <div>
                      <h3 className="text-2xl font-bold text-white">{item.name}</h3>
                      <p className="text-slate-400 text-sm leading-relaxed mt-1">{item.description}</p>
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
                    <span className="text-3xl font-extrabold text-white">{formatPrice(item.price)}</span>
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
            );
          })}
        </div>
      )}
    </div>
  );
}
