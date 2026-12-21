import React, { useEffect, useState } from 'react';
import { Sparkles, ArrowRight, Eye, Loader2 } from 'lucide-react';
import { Link, useOutletContext } from 'react-router-dom';
import { AnatomicalEye } from './components/AnatomicalEye';
import { ProductBottle } from './components/ProductBottle';
import { Reveal } from './components/Reveal';
import { IntroLoader } from './components/IntroLoader';
import { LineReveal } from './components/LineReveal';
import { useStore } from './lib/store';
import { api, type Product } from './lib/api';

const formatPrice = (n: number) => `₹${n.toLocaleString('en-IN')}`;

export default function App() {
  const { user, addToCart } = useStore();
  const { setIsAuthOpen } = useOutletContext<{ setIsAuthOpen: (open: boolean) => void }>();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [introDone, setIntroDone] = useState(false);

  useEffect(() => {
    api.products.list()
      .then(setProducts)
      .catch(() => setProducts([]))
      .finally(() => setLoading(false));
  }, []);

  const featured = products.slice(0, 6);

  return (
    <>
      <IntroLoader onComplete={() => setIntroDone(true)} />
      {/* Hero Section */}
      <section className="relative min-h-screen flex items-center overflow-hidden">
        <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-2 gap-12 items-center relative z-10 w-full py-16">
          <div className="space-y-8">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-brand-blue/10 border border-brand-blue/30 text-brand-cyan text-xs font-semibold tracking-wide uppercase">
              <Sparkles className="w-3.5 h-3.5" /> Next-Gen Ophthalmic Relief
            </div>
            {introDone ? (
              <LineReveal
                delay={0.1}
                lines={[
                  <>Advanced</>,
                  <span className="text-brand-blue" key="nm">Nano-Micelle</span>,
                  <>Eye Therapy</>,
                ]}
                className="text-5xl lg:text-7xl font-extrabold tracking-tight leading-tight"
                lineClassName="block"
              />
            ) : (
              <h1 className="text-5xl lg:text-7xl font-extrabold tracking-tight leading-tight text-brand-sage">
                Advanced <br />
                <span className="text-brand-blue">Nano-Micelle</span> <br />
                Eye Therapy
              </h1>
            )}
            <Reveal delay={introDone ? 0.45 : 0.15}>
            <p className="text-lg text-slate-500 max-w-xl leading-relaxed">
              Patented sustained-release technology for 12-hour corneal hydration and repair.
            </p>
            </Reveal>
            <Reveal delay={introDone ? 0.6 : 0.3}>
            <div className="flex gap-4">
              <a href="#products" className="px-8 py-4 rounded-full bg-brand-blue text-white font-semibold shadow-lg shadow-brand-blue/25 transition-transform duration-300 hover:scale-[1.04]">Explore Catalog</a>
              <a href="/eye-care-guide" className="px-8 py-4 rounded-full bg-slate-900 border border-slate-700 text-slate-600 font-semibold transition-transform duration-300 hover:scale-[1.04]">Clinical Data</a>
            </div>
            </Reveal>
          </div>
          <div className="w-full">
            <AnatomicalEye />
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
            <p className="text-center text-slate-500">No products available yet. Check back soon.</p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {featured.map((p, i) => {
                return (
                  <Reveal key={p.id} delay={i * 0.08}>
                  <Link to={`/products/${p.slug}`} className="block">
                  <div className="p-8 rounded-3xl bg-slate-900/50 border border-slate-800 hover:border-brand-blue/50 hover:-translate-y-1.5 hover:shadow-2xl hover:shadow-brand-blue/10 transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] flex flex-col items-center text-center h-full">
                    <div className="w-40 h-44 mb-4 relative">
                      <div className="absolute inset-6 rounded-full bg-brand-blue/15 blur-2xl" />
                      <ProductBottle name={p.name} className="w-full h-full" />
                    </div>
                    <h3 className="text-2xl font-bold mb-2 text-brand-sage">{p.name}</h3>
                    <p className="text-slate-500 text-sm mb-6 flex-grow">{p.description}</p>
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
                        className="w-full py-3 rounded-xl bg-slate-800 text-brand-sage hover:bg-brand-blue hover:text-white transition-colors font-medium"
                    >
                        {user ? 'Add to Cart' : 'Sign in to Order'}
                    </button>
                  </div>
                  </Link>
                  </Reveal>
                );
              })}
            </div>
          )}
        </div>
      </section>
    </>
  );
}
