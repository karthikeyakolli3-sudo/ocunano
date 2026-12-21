import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useOutletContext } from 'react-router-dom';
import { useStore } from '../lib/store';
import { api, type Order } from '../lib/api';

export function Account() {
  const { user, logout } = useStore();
  const navigate = useNavigate();
  const [orders, setOrders] = useState<Order[]>([]);
  const [ordersLoading, setOrdersLoading] = useState(true);
  const [ordersError, setOrdersError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setOrdersLoading(true);
      setOrdersError(null);
      try {
        const data = await api.orders.mine();
        if (!cancelled) setOrders(data);
      } catch (err) {
        if (!cancelled) {
          setOrdersError(err instanceof Error ? err.message : 'Failed to load orders.');
        }
      } finally {
        if (!cancelled) setOrdersLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const setIsAuthOpen = useOutletContext<{ setIsAuthOpen: (open: boolean) => void }>().setIsAuthOpen;

  if (!user) {
    return (
      <div className="max-w-7xl mx-auto px-6 py-16">
        <h1 className="text-4xl font-extrabold tracking-tight mb-8">Sign in to access your account</h1>
        <div className="bg-slate-900/60 border border-slate-800 rounded-3xl p-8 max-w-md mx-auto">
          <p className="text-slate-500 text-sm mb-6">Please sign in to view your account details, orders, and profile.</p>
          <button
            onClick={() => setIsAuthOpen(true)}
            className="w-full py-3 rounded-xl bg-brand-blue text-white font-semibold hover:bg-brand-blue/90 transition-colors"
          >
            Sign In
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-6 py-16">
      <h1 className="text-4xl font-extrabold tracking-tight mb-8">My Account</h1>

      {/* Profile Section */}
      <div className="bg-slate-900/60 border border-slate-800 rounded-3xl p-8 mb-8">
        <h2 className="text-2xl font-bold mb-4">Profile</h2>
        <div className="grid grid-cols-2 gap-6">
          <div>
            <p className="text-slate-500 text-sm uppercase tracking-wider mb-2">Name</p>
            <p className="text-lg font-medium">{user.name}</p>
          </div>
          <div>
            <p className="text-slate-500 text-sm uppercase tracking-wider mb-2">Email</p>
            <p className="text-lg font-medium">{user.email}</p>
          </div>
        </div>
      </div>

      {/* Orders Section */}
      <div className="bg-slate-900/60 border border-slate-800 rounded-3xl p-8 mb-8">
        <h2 className="text-2xl font-bold mb-4">My Orders</h2>
        {ordersLoading ? (
          <p className="text-slate-500 text-sm">Loading orders...</p>
        ) : ordersError ? (
          <p className="text-red-400 text-sm">{ordersError}</p>
        ) : orders.length === 0 ? (
          <p className="text-slate-500 text-sm mb-4">You haven't placed any orders yet.</p>
        ) : (
          <div className="space-y-3">
            {orders.map((order) => (
              <Link
                key={order.id}
                to={`/order-tracking/${order.order_number}`}
                className="flex items-center justify-between p-4 rounded-2xl bg-slate-800/40 border border-slate-700/80 hover:border-brand-blue/50 transition-colors"
              >
                <div>
                  <p className="font-medium text-brand-sage">{order.order_number}</p>
                  <p className="text-slate-500 text-xs mt-1">
                    {new Date(order.created_at).toLocaleDateString('en-IN')} · {order.items?.length ?? 0} item(s)
                  </p>
                </div>
                <div className="text-right">
                  <p className="font-medium text-brand-sage">₹{order.total.toLocaleString('en-IN')}</p>
                  <p className={`text-xs mt-1 ${order.payment_status === 'paid' ? 'text-brand-sage' : 'text-red-400'}`}>
                    {order.status}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        )}
        <Link to="/order-tracking" className="mt-4 inline-block text-brand-blue underline hover:text-brand-cyan transition-colors">Track another order</Link>
      </div>

      {/* Logout */}
      <div className="mt-8">
        <button
          onClick={() => {
            logout();
            navigate('/');
          }}
          className="w-full py-3 rounded-xl bg-red-500/20 border border-red-500/50 text-red-400 font-medium hover:bg-red-500/30 transition-colors"
        >
          Log Out
        </button>
      </div>
    </div>
  );
}