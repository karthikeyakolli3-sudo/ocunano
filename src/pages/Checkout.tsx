import React, { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Loader2, CheckCircle2, Lock } from 'lucide-react';
import { useStore } from '../lib/store';
import { api } from '../lib/api';

const formatPrice = (n: number) => `₹${n.toLocaleString('en-IN')}`;

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => { open: () => void };
  }
}

function loadRazorpay(): Promise<boolean> {
  return new Promise((resolve) => {
    if (window.Razorpay) return resolve(true);
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

export function Checkout() {
  const { user, cart, cartTotal, clearCart } = useStore();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: user?.name || '',
    phone: '',
    email: user?.email || '',
    address: '',
    city: '',
    state: '',
    pincode: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [couponCode, setCouponCode] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState<{ discount: number; finalAmount: number } | null>(null);
  const [applyingCoupon, setApplyingCoupon] = useState(false);

  const set = (key: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm((f) => ({ ...f, [key]: e.target.value }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await api.orders.create({
        items: cart.map((l) => ({ productId: l.productId, quantity: l.quantity })),
        shipping: form,
        couponCode: couponCode || undefined,
      });

      const finalAmount = appliedCoupon ? appliedCoupon.finalAmount : cartTotal + 49;

      // If Razorpay keys configured, open payment
      if (res.razorpay) {
        const loaded = await loadRazorpay();
        if (!loaded || !window.Razorpay) {
          throw new Error('Payment gateway failed to load. Please try again.');
        }
        const rzp = new window.Razorpay({
          key: res.razorpay.keyId,
          order_id: res.razorpay.orderId,
          amount: Math.round(res.order.total * 100),
          currency: 'INR',
          name: 'OcuNano Labs',
          description: `Order ${res.order.order_number}`,
          handler: async (payment: { razorpay_payment_id: string }) => {
            await api.orders.verify(res.order.id, {
              paymentId: payment.razorpay_payment_id,
              razorpayOrderId: res.razorpay!.orderId,
            });
            clearCart();
            navigate(`/order-success/${res.order.id}?total=${finalAmount}`);
          },
          theme: { color: '#b15f2c' },
        });
        rzp.open();
        setLoading(false);
      } else {
        // No Razorpay keys — create order as pending (offline/COD)
        clearCart();
        navigate(`/order-success/${res.order.id}?total=${finalAmount}`);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Checkout failed. Please try again.');
      setLoading(false);
    }
  };

  const applyCoupon = async () => {
    if (!couponCode.trim()) return;
    setApplyingCoupon(true);
    try {
      const res = await api.coupons.apply({ code: couponCode.trim(), orderAmount: cartTotal });
      setAppliedCoupon({ discount: res.discount_amount, finalAmount: res.final_amount });
    } catch {
      setAppliedCoupon(null);
      setError('Invalid or expired coupon code');
    } finally {
      setApplyingCoupon(false);
    }
  };

  const inputCls = "w-full bg-slate-800/50 border border-slate-700/80 rounded-xl px-4 py-3 text-brand-sage placeholder-slate-500 focus:outline-none focus:border-brand-blue transition-colors";
  const labelCls = "block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2";

  return (
    <div className="max-w-7xl mx-auto px-6 py-16">
      <h1 className="text-4xl font-extrabold tracking-tight mb-12">Checkout</h1>

      {error && (
        <div className="mb-8 px-4 py-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-300 text-sm">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
        <form onSubmit={handleSubmit} className="lg:col-span-2 space-y-6">
          <div className="p-8 rounded-3xl bg-slate-900/60 border border-slate-800 space-y-6">
            <h2 className="text-xl font-bold">Shipping Address</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div>
                <label className={labelCls}>Full Name</label>
                <input className={inputCls} value={form.name} onChange={set('name')} placeholder="Name" required />
              </div>
              <div>
                <label className={labelCls}>Phone</label>
                <input className={inputCls} value={form.phone} onChange={set('phone')} placeholder="10-digit mobile" required />
              </div>
              <div className="sm:col-span-2">
                <label className={labelCls}>Email</label>
                <input type="email" className={inputCls} value={form.email} onChange={set('email')} placeholder="name@medical.com" required />
              </div>
              <div className="sm:col-span-2">
                <label className={labelCls}>Address</label>
                <input className={inputCls} value={form.address} onChange={set('address')} placeholder="House no, street, area" required />
              </div>
              <div>
                <label className={labelCls}>City</label>
                <input className={inputCls} value={form.city} onChange={set('city')} placeholder="City" required />
              </div>
              <div className="grid grid-cols-2 gap-6">
                <div>
                  <label className={labelCls}>State</label>
                  <input className={inputCls} value={form.state} onChange={set('state')} placeholder="State" required />
                </div>
                <div>
                  <label className={labelCls}>Pincode</label>
                  <input className={inputCls} value={form.pincode} onChange={set('pincode')} placeholder="533124" required />
                </div>
              </div>
              <div className="sm:col-span-2">
                <div className="flex gap-2">
                  <input
                    className={inputCls}
                    value={couponCode}
                    onChange={(e) => setCouponCode(e.target.value)}
                    placeholder="Coupon code"
                  />
                  <button
                    type="button"
                    onClick={applyCoupon}
                    disabled={applyingCoupon || !couponCode.trim()}
                    className="w-auto px-4 py-3 rounded-xl bg-brand-sage hover:bg-brand-sage/90 text-white font-semibold disabled:opacity-60 transition-colors"
                  >
                    {applyingCoupon ? 'Applying…' : 'Apply'}
                  </button>
                </div>
                {appliedCoupon && (
                  <p className="mt-2 text-xs text-brand-sage">Discount applied: −{formatPrice(appliedCoupon.discount)}</p>
                )}
              </div>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading || cart.length === 0}
            className="w-full py-4 rounded-xl bg-brand-blue hover:bg-brand-blue/90 text-white font-semibold flex items-center justify-center gap-2 transition-colors disabled:opacity-60"
          >
            {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Lock className="w-5 h-5" />}
            {loading ? 'Processing…' : `Pay ${formatPrice(appliedCoupon ? appliedCoupon.finalAmount : cartTotal + 49)}`}
          </button>
        </form>

        <div className="lg:col-span-1">
          <div className="p-8 rounded-3xl bg-slate-900/60 border border-slate-800 space-y-4 sticky top-28">
            <h2 className="text-xl font-bold">Order Summary</h2>
            <div className="space-y-2 text-sm max-h-64 overflow-y-auto">
              {cart.map((l) => (
                <div key={l.productId} className="flex justify-between text-slate-500">
                  <span className="truncate pr-4">{l.name} × {l.quantity}</span>
                  <span>{formatPrice(l.price * l.quantity)}</span>
                </div>
              ))}
            </div>
            <div className="border-t border-slate-800 pt-4 space-y-2 text-sm">
              <div className="flex justify-between text-slate-500"><span>Subtotal</span><span>{formatPrice(cartTotal)}</span></div>
              <div className="flex justify-between text-slate-500"><span>Shipping</span><span>{formatPrice(49)}</span></div>
              {appliedCoupon && (
                <div className="flex justify-between text-green-400 text-xs"><span>Discount</span><span>−{formatPrice(appliedCoupon.discount)}</span></div>
              )}
              <div className="flex justify-between text-brand-sage font-bold text-lg"><span>Total</span><span>{formatPrice(appliedCoupon ? appliedCoupon.finalAmount : cartTotal + 49)}</span></div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function OrderSuccess() {
  const [searchParams] = useSearchParams();
  const totalParam = searchParams.get('total');
  const total = totalParam ? Number(totalParam) : NaN;
  return (
    <div className="max-w-7xl mx-auto px-6 py-24 text-center space-y-6">
      <div className="w-20 h-20 mx-auto rounded-3xl bg-brand-blue/10 flex items-center justify-center">
        <CheckCircle2 className="w-10 h-10 text-brand-blue" />
      </div>
      <h1 className="text-3xl font-bold">Order Confirmed</h1>
      <p className="text-slate-500 max-w-md mx-auto">
        Thank you for your order{!Number.isNaN(total) ? `, ${formatPrice(total)}` : ''}.
        A confirmation email has been sent to your inbox.
      </p>
    </div>
  );
}
