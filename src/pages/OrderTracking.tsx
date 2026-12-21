import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import { useStore } from '../lib/store';
import { api } from '../lib/api';
import { ProductBottle } from '../components/ProductBottle';

const formatPrice = (n: number) => `₹${n.toLocaleString('en-IN')}`;

export function OrderTracking() {
  const { orderNumber } = useParams<{ orderNumber?: string }>();
  const [order, setOrder] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const { user } = useStore();

  const loadOrder = async () => {
    if (!orderNumber) {
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const trackingData = await api.orders.track(orderNumber);
      setOrder(trackingData);
    } catch (err) {
      console.error('Failed to load order tracking:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!orderNumber) {
      setLoading(false);
      return;
    }
    loadOrder();
  }, [orderNumber]);

  if (!orderNumber) {
    return (
      <div className="max-w-7xl mx-auto px-6 py-16">
        <h1 className="text-4xl font-extrabold tracking-tight mb-8">Order Tracking</h1>
        <p className="text-slate-500 text-lg">Enter your order number to track your order.</p>
        <Link to="/catalog" className="inline-block px-6 py-3 rounded-xl bg-brand-blue text-white font-semibold hover:bg-brand-blue/90 transition-colors">Browse Products</Link>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-6 py-16">
        <h1 className="text-4xl font-extrabold tracking-tight mb-8">Order Tracking</h1>
        <div className="flex justify-center py-16">
          <Loader2 className="w-8 h-8 text-brand-blue animate-spin" />
        </div>
        <p className="text-slate-500 text-center mt-4">Loading order details...</p>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="max-w-7xl mx-auto px-6 py-16">
        <h1 className="text-4xl font-extrabold tracking-tight mb-8">Order Tracking</h1>
        <p className="text-slate-500 text-center">Order not found. Please check your order number.</p>
        <Link to="/catalog" className="inline-block px-6 py-3 rounded-xl bg-brand-blue text-white font-semibold hover:bg-brand-blue/90 transition-colors">Browse Products</Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-6 py-16">
      <h1 className="text-4xl font-extrabold tracking-tight mb-8">Order Tracking</h1>

      <div className="bg-slate-900/60 border border-slate-800 rounded-3xl p-8 mb-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div>
            <p className="text-slate-500 text-sm uppercase tracking-wider mb-2">Order Number</p>
            <p className="text-2xl font-mono text-brand-sage">{order.order_number}</p>
          </div>
          <div>
            <p className="text-slate-500 text-sm uppercase tracking-wider mb-2">Status</p>
            <p className={`text-lg font-medium ${order.payment_status === 'paid' ? 'text-brand-sage' : 'text-red-400'}`}>
              {order.status}
            </p>
          </div>
          <div>
            <p className="text-slate-500 text-sm uppercase tracking-wider mb-2">Payment</p>
            <p className={order.payment_status === 'paid' ? 'text-brand-sage' : 'text-red-400'}>
              {order.payment_status}
            </p>
          </div>
        </div>
      </div>

      {/* Order Details */}
      {order.items && order.items.length > 0 ? (
        <div className="overflow-x-auto">
          <table className="w-full rounded-3xl bg-slate-900/60 border border-slate-800">
            <thead>
              <tr className="border-b border-slate-800/50">
                <th className="p-4 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Product</th>
                <th className="p-4 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Price</th>
                <th className="p-4 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Quantity</th>
              </tr>
            </thead>
            <tbody>
              {order.items.map((item: any) => (
                <tr key={item.product_id} className="border-b border-slate-800/50">
                  <td className="p-4">
                    <div className="flex items-center gap-3">
                      <ProductBottle name={item.product_name} className="w-10 h-10" />
                      <span>{item.product_name}</span>
                    </div>
                  </td>
                  <td className="p-4">
                    <span>{formatPrice(item.price)}</span>
                  </td>
                  <td className="p-4">
                    <span>{item.quantity}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <p className="text-slate-500 text-center">No items in this order</p>
      )}

      {/* Order Summary */}
      <div className="mt-8 pt-8 border-t border-slate-800/80">
        <div className="flex justify-between text-slate-500 text-sm">
          <span>Total</span>
          <span>{formatPrice(order.total)}</span>
        </div>
        <div className="flex justify-between text-slate-500 text-sm mt-2">
          <span>Shipping</span>
          <span>{formatPrice(49)}</span>
        </div>
      </div>

      <Link to="/catalog" className="mt-6 inline-block px-6 py-3 rounded-xl bg-brand-blue text-white font-semibold hover:bg-brand-blue/90 transition-colors">
        Continue Shopping
      </Link>
    </div>
  );
}
