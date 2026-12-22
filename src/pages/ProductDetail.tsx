import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { Loader2, ArrowRight, ShoppingBag, Mail, RefreshCw, MessageCircle } from 'lucide-react';
import { ProductBottle } from '../components/ProductBottle';
import { Reveal } from '../components/Reveal';
import { useStore } from '../lib/store';
import { api, type Product } from '../lib/api';

const formatPrice = (n: number) => `₹${n.toLocaleString('en-IN')}`;

export function ProductDetail() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { user, addToCart } = useStore();
  const [product, setProduct] = useState<Product | null>(null);
  const [suggestions, setSuggestions] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!slug) return;
    let cancelled = false;
    api.products.get(slug)
      .then((p) => { if (!cancelled) setProduct(p); })
      .catch(() => { if (!cancelled) setError('Product not found.'); })
      .finally(() => { if (!cancelled) setLoading(false); });

    api.products.listAll()
      .then((all) => { if (!cancelled) setSuggestions(all.filter((p) => p.slug !== slug).slice(0, 6)); })
      .catch(() => {});

    return () => { cancelled = true; };
  }, [slug]);

  const handleAddToCart = () => {
    if (!product) return;
    if (!user) {
      // fall back handled via auth prompt in store; just add anyway then open cart
      addToCart(product.id, product.name, product.price);
      navigate('/cart');
      return;
    }
    addToCart(product.id, product.name, product.price);
    navigate('/cart');
  };

  const handleOrderNow = () => {
    if (!product) return;
    if (!user) {
      addToCart(product.id, product.name, product.price);
      navigate('/cart');
      return;
    }
    addToCart(product.id, product.name, product.price);
    navigate('/checkout');
  };

  const handleBulkEnquiry = () => {
    if (!product) return;
    const msg = `Hi, I'd like a bulk/wholesale quote for:\n\n• ${product.name}\n• Category: ${product.category}\n• MRP: ${formatPrice(product.mrp)}\n\nPlease share wholesale pricing and minimum order quantity.`;
    window.open(`https://wa.me/919703731199?text=${encodeURIComponent(msg)}`, '_blank');
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-6 py-24 flex justify-center">
        <Loader2 className="w-10 h-10 text-brand-blue animate-spin" />
      </div>
    );
  }
  if (error || !product) {
    return (
      <div className="max-w-7xl mx-auto px-6 py-24 text-center space-y-4">
        <RefreshCw className="w-10 h-10 mx-auto text-slate-500" onClick={() => window.location.reload()} style={{ cursor: 'pointer' }} />
        <h1 className="text-3xl font-bold text-brand-sage">{error || 'Product not found'}</h1>
        <Link to="/catalog" className="px-8 py-3 rounded-full bg-brand-blue text-white font-semibold hover:bg-brand-blue/90 transition-colors">
          Back to Catalog
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-6 py-16 space-y-16">
      {/* Product detail header */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-start">
        <div className="space-y-6">
          <div className="relative w-full aspect-square rounded-3xl bg-slate-900/60 border border-slate-800 overflow-hidden flex items-center justify-center">
            <div className="absolute inset-6 rounded-full bg-brand-blue/15 blur-2xl" />
            <ProductBottle name={product.name} className="w-full h-full" />
          </div>
          <p className="text-xs font-semibold uppercase tracking-widest text-brand-cyan mb-1">{product.category}</p>
          <Reveal delay={0.1}>
          <h1 className="text-4xl lg:text-5xl font-extrabold tracking-tight text-brand-sage">{product.name}</h1>
          </Reveal>
          <Reveal delay={0.2}>
          <p className="text-lg text-slate-400 leading-relaxed max-w-md">{product.description}</p>
          </Reveal>
          {product.dosage && (
            <Reveal delay={0.25}>
            <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-slate-800 border border-slate-700 text-xs text-slate-300 inline-block">
              <Mail className="w-3.5 h-3.5" /> {product.dosage}
            </div>
            </Reveal>
          )}
          <Reveal delay={0.3}>
          <div className="pt-6 mt-6 border-t border-slate-800/60 space-y-2">
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Usage Instructions</p>
            <p className="text-slate-400 text-sm leading-relaxed">{product.usage_instructions}</p>
          </div>
          </Reveal>
        </div>

        <div className="space-y-6">
          <div className="space-y-4">
            <div>
              <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Price</span>
              <div className="flex items-baseline gap-2">
                <span className="text-4xl font-extrabold text-brand-sage">{formatPrice(product.price)}</span>
                {product.discount_percent > 0 && (
                  <span className="text-xl text-slate-500 line-through">{formatPrice(product.mrp)}</span>
                )}
              </div>
              {product.discount_percent > 0 && (
                <span className="text-sm font-semibold text-brand-cyan">{product.discount_percent}% OFF</span>
              )}
            </div>
            <div className="flex items-center gap-2">
              <span className={`text-xs font-medium px-2.5 py-1 rounded-full ${product.stock > 0 ? 'bg-brand-blue/10 text-brand-cyan' : 'bg-red-500/10 text-red-300'}`}>
                {product.stock > 0 ? `In Stock (${product.stock})` : 'Out of Stock'}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <button
              onClick={handleAddToCart}
              disabled={product.stock <= 0}
              className="w-full py-4 rounded-xl bg-slate-800 text-brand-sage hover:bg-brand-blue hover:text-white transition-colors font-semibold shadow-lg disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              <ShoppingBag className="w-5 h-5" />
              {product.stock <= 0 ? 'Out of Stock' : 'Add to Cart'}
            </button>
            <button
              onClick={handleOrderNow}
              disabled={product.stock <= 0}
              className="w-full py-4 rounded-xl bg-brand-blue text-white font-semibold shadow-lg shadow-brand-blue/25 hover:bg-brand-blue/90 hover:scale-[1.02] transition-all disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              Order Now <ArrowRight className="w-5 h-5" />
            </button>
          </div>

          <button
            onClick={handleBulkEnquiry}
            className="w-full py-4 rounded-xl border-2 border-brand-cyan/50 text-brand-cyan hover:bg-brand-cyan hover:text-slate-900 transition-colors font-semibold flex items-center justify-center gap-2"
          >
            <MessageCircle className="w-5 h-5" />
            Bulk / Wholesale Enquiry
          </button>

          <Link
            to={`/reviews?productId=${product.id}`}
            className="w-full py-3 rounded-xl border border-slate-700/80 text-slate-300 hover:border-brand-blue hover:text-brand-cyan transition-colors font-medium text-sm flex items-center justify-center gap-2"
          >
            View Product Reviews
          </Link>
          <p className="text-xs text-slate-500 text-center">
            Secure payment • Cash on delivery available
          </p>
        </div>
      </div>

      {/* Suggested / bulk products section below */}
      <div className="border-t border-slate-800/60 pt-12 mt-12">
        <div className="flex items-center justify-between mb-10">
          <h2 className="text-3xl font-extrabold tracking-tight text-brand-sage">Suggested for You</h2>
          <p className="text-slate-500 text-sm">Bulk clinical formulations</p>
        </div>

        {suggestions.length === 0 ? (
          <p className="text-center text-slate-500 py-12">No additional suggestions available.</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {suggestions.map((p, i) => (
              <Reveal key={p.id} delay={i * 0.06}>
              <div className="p-8 rounded-3xl bg-slate-900/50 border border-slate-800 hover:border-brand-blue/50 hover:-translate-y-1.5 hover:shadow-2xl hover:shadow-brand-blue/10 transition-all duration-500 flex flex-col h-full">
                <div className="w-32 h-36 mb-4 relative mx-auto">
                  <div className="absolute inset-6 rounded-full bg-brand-blue/10 blur-2xl" />
                  <ProductBottle name={p.name} className="w-full h-full" />
                </div>
                <Link to={`/products/${p.slug}`} className="group">
                  <h3 className="text-xl font-bold text-brand-sage group-hover:text-brand-cyan transition-colors mb-2">{p.name}</h3>
                  <p className="text-slate-500 text-sm mb-4 flex-grow">{p.description}</p>
                </Link>
                <div className="mt-auto pt-6 border-t border-slate-800/60">
                  <span className="text-2xl font-bold text-brand-sage block">{formatPrice(p.price)}</span>
                  <Link
                    to={`/products/${p.slug}`}
                    className="w-full py-3 rounded-xl bg-slate-800 text-brand-sage hover:bg-brand-blue hover:text-white transition-colors font-medium text-sm mt-3 block text-center"
                  >
                    View Details
                  </Link>
                </div>
              </div>
              </Reveal>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
