import React from 'react';
import { Link } from 'react-router-dom';
import { Minus, Plus, Trash2, ShoppingBag, ArrowRight } from 'lucide-react';
import { useStore } from '../lib/store';

const formatPrice = (n: number) => `₹${n.toLocaleString('en-IN')}`;

export function Cart() {
  const { cart, cartTotal, cartCount, setQuantity, removeFromCart, clearCart } = useStore();

  if (cart.length === 0) {
    return (
      <div className="max-w-7xl mx-auto px-6 py-24 text-center space-y-6">
        <div className="w-20 h-20 mx-auto rounded-3xl bg-slate-800 flex items-center justify-center">
          <ShoppingBag className="w-10 h-10 text-slate-500" />
        </div>
        <h1 className="text-3xl font-bold">Your cart is empty</h1>
        <p className="text-slate-500">Browse the catalog to add clinical products.</p>
        <Link to="/catalog" className="inline-block px-8 py-4 rounded-full bg-brand-blue text-white font-semibold hover:bg-brand-blue/90 transition-colors">
          Browse Catalog
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-6 py-16">
      <div className="flex items-center justify-between mb-12">
        <h1 className="text-4xl font-extrabold tracking-tight">Your Cart</h1>
        <button onClick={clearCart} className="text-sm text-slate-500 hover:text-red-400 transition-colors">
          Clear cart
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
        <div className="lg:col-span-2 space-y-4">
          {cart.map((line) => (
            <div key={line.productId} className="p-6 rounded-3xl bg-slate-900/60 border border-slate-800 flex items-center gap-6">
              <div className="flex-1">
                <h3 className="text-lg font-bold">{line.name}</h3>
                <p className="text-slate-400 text-sm mt-1">{formatPrice(line.price)} each</p>
              </div>
              <div className="flex items-center gap-3">
                <button
                  onClick={() => setQuantity(line.productId, line.quantity - 1)}
                  className="p-2 rounded-lg bg-slate-800 text-slate-300 hover:bg-slate-700 transition-colors"
                  aria-label="Decrease quantity"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="w-8 text-center font-semibold">{line.quantity}</span>
                <button
                  onClick={() => setQuantity(line.productId, line.quantity + 1)}
                  className="p-2 rounded-lg bg-slate-800 text-slate-300 hover:bg-slate-700 transition-colors"
                  aria-label="Increase quantity"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
              <span className="w-24 text-right font-bold">{formatPrice(line.price * line.quantity)}</span>
              <button
                onClick={() => removeFromCart(line.productId)}
                className="p-2 rounded-lg bg-slate-800 text-slate-400 hover:text-red-400 transition-colors"
                aria-label="Remove item"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>

        <div className="lg:col-span-1">
          <div className="p-8 rounded-3xl bg-slate-900/60 border border-slate-800 space-y-6 sticky top-28">
            <h2 className="text-xl font-bold">Order Summary</h2>
            <div className="space-y-3 text-sm">
              <div className="flex justify-between text-slate-400">
                <span>Items ({cartCount})</span>
                <span>{formatPrice(cartTotal)}</span>
              </div>
              <div className="flex justify-between text-slate-400">
                <span>Shipping</span>
                <span>{formatPrice(49)}</span>
              </div>
              <div className="flex justify-between text-slate-400">
                <span>Total</span>
                <span className="text-brand-sage font-bold text-lg">{formatPrice(cartTotal + 49)}</span>
              </div>
            </div>
            <Link
              to="/checkout"
              className="w-full py-4 rounded-xl bg-brand-blue hover:bg-brand-blue/90 text-white font-semibold flex items-center justify-center gap-2 transition-colors"
            >
              Proceed to Checkout <ArrowRight className="w-5 h-5" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
