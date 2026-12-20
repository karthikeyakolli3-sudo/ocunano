import React, { useEffect, useState } from 'react';
import { Sparkles, ArrowRight, Eye, Droplet, Zap, Clock, Loader2 } from 'lucide-react';
import { useOutletContext } from 'react-router-dom';
import { InteractiveEyeHero } from './components/InteractiveEyeHero';
import { useStore } from './lib/store';
import { api, type Product } from './lib/api';

const iconFor = (category: string) => {
  if (category.toLowerCase().includes('night') || category.toLowerCase().includes('sleep')) return Clock;
  if (category.toLowerCase().includes('digital') || category.toLowerCase().includes('blue')) return Zap;
  return Droplet;
};

const formatPrice = (n: number) => `₹${n.toLocaleString('en-IN')}`;

export default function App() {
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

  const featured = products.slice(0, 6);

  return (
    <>
      {/* Hero Section */}
      <section className="relative min-h-screen flex items-center overflow-hidden">
        <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-2 gap-12 items-center relative z-10 w-full py-16">
          <div className="space-y-8">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-brand-blue/10 border border-brand-blue/30 text-brand-cyan text-xs font-semibold tracking-wide uppercase">
              <Sparkles className="w-3.5 h-3.5" /> Next-Gen Ophthalmic Relief
            </div>
            <h1 className="text-5xl lg:text-7xl font-extrabold tracking-tight leading-tight">
              Advanced <br />
              <span className="text-brand-blue">Nano-Micelle</span> <br />
              Eye Therapy
            </h1>
            <p className="text-lg text-slate-400 max-w-xl leading-relaxed">
              Patented sustained-release technology for 12-hour corneal hydration and repair.
            </p>
            <div className="flex gap-4">
              <a href="#products" className="px-8 py-4 rounded-full bg-brand-blue text-white font-semibold shadow-lg shadow-brand-blue/25 hover:scale-105 transition-transform">Explore Catalog</a>
              <a href="#products" className="px-8 py-4 rounded-full bg-slate-900 border border-slate-700 text-slate-200 font-semibold">Clinical Data</a>
            </div>
          </div>
          <div className="w-full">
            <InteractiveEyeHero />
          </div>
        </div>
      </section>

      {/* Products Section */}
      <section id="products" className="py-24 border-t border-slate-800 bg-brand-dark/50">
        <div className="max-w-7xl mx-auto px-6">
          <h2 className="text-4xl font-bold text-center mb-16">Clinical Product Lineup</h2>
          {loading ? (
            <div className="flex justify-center py-16">
              <Loader2 className="w-8 h-8 text-brand-blue animate-spin" />
            </div>
          ) : featured.length === 0 ? (
            <p className="text-center text-slate-400">No products available yet. Check back soon.</p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {featured.map((p) => {
                const Icon = iconFor(p.category);
                return (
                  <div key={p.id} className="p-8 rounded-3xl bg-slate-900/50 border border-slate-800 hover:border-brand-blue/50 transition-all flex flex-col items-center text-center">
                    <div className="w-16 h-16 rounded-2xl bg-brand-blue/10 flex items-center justify-center text-brand-blue mb-6">
                      <Icon className="w-8 h-8" />
                    </div>
                    <h3 className="text-2xl font-bold mb-2">{p.name}</h3>
                    <p className="text-slate-400 text-sm mb-6 flex-grow">{p.description}</p>
                    <div className="mb-2">
                      {p.discount_percent > 0 && (
                        <span className="text-slate-500 line-through mr-2">{formatPrice(p.mrp)}</span>
                      )}
                      <span className="text-3xl font-bold">{formatPrice(p.price)}</span>
                    </div>
                    {p.discount_percent > 0 && (
                      <span className="text-xs font-semibold text-brand-cyan mb-4">{p.discount_percent}% OFF</span>
                    )}
                    <button
                        onClick={() => user ? addToCart(p.id, p.name, p.price) : setIsAuthOpen(true)}
                        className="w-full py-3 rounded-xl bg-slate-800 hover:bg-brand-blue transition-colors font-medium"
                    >
                        {user ? 'Add to Cart' : 'Sign in to Order'}
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>
    </>
  );
}
