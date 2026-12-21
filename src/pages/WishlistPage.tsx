import React, { useEffect } from 'react';
import { Loader2 } from 'lucide-react';
import { useOutletContext, Link } from 'react-router-dom';
import { useStore } from '../lib/store';
import { ProductBottle } from '../components/ProductBottle';

export function WishlistPage() {
  const { user, addToWishlist, removeFromWishlist, isInWishlist, loadWishlist, wishlistLoading, wishlist } = useStore();
  const { setIsAuthOpen } = useOutletContext<{ setIsAuthOpen: (open: boolean) => void }>();

  // Load wishlist on mount (already done in store, but let's reload UI state)
  useEffect(() => {
    if (user) {
      loadWishlist();
    }
  }, [user, loadWishlist]);

  const handleRemove = async (productId: number) => {
    try {
      await removeFromWishlist(productId);
      // Refresh from API
      await loadWishlist();
    } catch {
      // silently ignore
    }
  };

  const handleToggle = async (productId: number, productName: string) => {
    if (isInWishlist(productId)) {
      await handleRemove(productId);
    } else {
      try {
        await addToWishlist(productId);
        // Refresh from API
        await loadWishlist();
      } catch {
        // silently ignore
      }
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-6 py-16">
      <h1 className="text-4xl font-extrabold tracking-tight mb-8">My Wishlist</h1>

      {wishlistLoading ? (
        <div className="flex justify-center py-16">
          <Loader2 className="w-8 h-8 text-brand-blue animate-spin" />
        </div>
      ) : wishlist.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {wishlist.map((item) => (
            <div
              key={item.id}
              className="p-6 rounded-3xl bg-slate-900/60 border border-slate-800 flex flex-col justify-between hover:border-brand-blue/50 transition-all h-full"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-xl font-bold text-brand-sage">{item.name}</h3>
                  <button
                    onClick={() => handleRemove(item.id)}
                    className="text-sm text-brand-blue hover:text-brand-cyan transition-colors"
                    aria-label="Remove from wishlist"
                  >
                    Remove
                  </button>
                </div>
                {item.discount_percent > 0 && (
                  <span className="text-xs font-medium px-2 py-1 rounded-full bg-brand-blue/10 text-brand-cyan uppercase tracking-wider">
                    {item.discount_percent}% OFF
                  </span>
                )}
                {item.stock > 0 ? (
                  <p className="text-slate-400 text-sm">In Stock (${item.stock})</p>
                ) : (
                  <p className="text-slate-400 text-sm">Out of Stock</p>
                )}
                <p className="text-slate-500 text-sm">₹{item.price.toLocaleString('en-IN')} (MRP: ₹{item.mrp.toLocaleString('en-IN')})</p>
              </div>

              <div className="pt-3 border-t border-slate-800/80">
                <ProductBottle name={item.name} className="w-full h-48" />
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="bg-slate-900/60 border border-slate-800 rounded-3xl p-8 text-center">
          <p className="text-slate-500 text-lg">Your wishlist is empty</p>
          <p className="text-slate-400 text-sm">Add products from the catalog to save them for later</p>
          <Link to="/catalog" className="inline-block mt-4 px-6 py-3 rounded-xl bg-brand-blue text-white font-semibold hover:bg-brand-blue/90 transition-colors">
            Browse Catalog
          </Link>
        </div>
      )}
    </div>
  );
}