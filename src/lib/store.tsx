import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { api, setToken, type Coupon, type User, type WishlistItem } from './api';

export type CartLine = { productId: number; name: string; price: number; quantity: number };

type StoreContextType = {
  user: User | null;
  authLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<void>;
  logout: () => void;
  forgotPassword: (email: string) => Promise<void>;
  resetPassword: (token: string, password: string) => Promise<void>;
  cart: CartLine[];
  addToCart: (productId: number, name: string, price: number) => void;
  removeFromCart: (productId: number) => void;
  setQuantity: (productId: number, quantity: number) => void;
  clearCart: () => void;
  cartCount: number;
  cartTotal: number;
  wishlist: WishlistItem[];
  wishlistLoading: boolean;
  loadWishlist: () => Promise<void>;
  addToWishlist: (productId: number) => Promise<void>;
  removeFromWishlist: (productId: number) => Promise<void>;
  checkWishlist: (productId: number) => Promise<boolean>;
  isInWishlist: (productId: number) => boolean;
  coupons: Coupon[];
  couponsLoading: boolean;
  loadCoupons: () => Promise<void>;
  applyCoupon: (code: string, orderAmount: number) => Promise<{ ok: boolean; discount_percent: number; discount_amount: number; final_amount: number } | null>;
  appliedCoupon: { code: string; discount_percent: number; discount_amount: number; final_amount: number } | null;
  clearCoupon: () => void;
};

const StoreContext = createContext<StoreContextType | null>(null);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [cart, setCart] = useState<CartLine[]>(() => {
    try {
      return JSON.parse(localStorage.getItem('ocunano_cart') || '[]');
    } catch {
      return [];
    }
  });

  // Restore session on load
  useEffect(() => {
    (async () => {
      if (!localStorage.getItem('ocunano_token')) {
        setAuthLoading(false);
        return;
      }
      try {
        const { user } = await api.auth.me();
        setUser(user);
      } catch {
        setToken(null);
      } finally {
        setAuthLoading(false);
      }
    })();
  }, []);

  // Persist cart
  useEffect(() => {
    localStorage.setItem('ocunano_cart', JSON.stringify(cart));
  }, [cart]);

  const login = useCallback(async (email: string, password: string) => {
    const res = await api.auth.login({ email, password });
    setToken(res.token);
    setUser(res.user);
  }, []);

  const register = useCallback(async (name: string, email: string, password: string) => {
    // Register no longer returns a token — the user must verify their email first.
    await api.auth.register({ name, email, password });
  }, []);

  const forgotPassword = useCallback(async (email: string) => {
    await api.auth.forgotPassword(email);
  }, []);

  const resetPassword = useCallback(async (token: string, password: string) => {
    await api.auth.resetPassword({ token, password });
  }, []);

  const logout = useCallback(() => {
    setToken(null);
    setUser(null);
  }, []);

  const addToCart = useCallback((productId: number, name: string, price: number) => {
    setCart((c) => {
      const existing = c.find((l) => l.productId === productId);
      if (existing) {
        return c.map((l) => (l.productId === productId ? { ...l, quantity: l.quantity + 1 } : l));
      }
      return [...c, { productId, name, price, quantity: 1 }];
    });
  }, []);

  const removeFromCart = useCallback((productId: number) => {
    setCart((c) => c.filter((l) => l.productId !== productId));
  }, []);

  const setQuantity = useCallback((productId: number, quantity: number) => {
    setCart((c) =>
      c.map((l) => (l.productId === productId ? { ...l, quantity: Math.max(1, quantity) } : l))
    );
  }, []);

  const clearCart = useCallback(() => setCart([]), []);

  const cartCount = useMemo(() => cart.reduce((n, l) => n + l.quantity, 0), [cart]);
  const cartTotal = useMemo(() => cart.reduce((n, l) => n + l.price * l.quantity, 0), [cart]);

  // Wishlist
  const [wishlist, setWishlist] = useState<WishlistItem[]>([]);
  const [wishlistLoading, setWishlistLoading] = useState(false);

  const loadWishlist = useCallback(async () => {
    if (!localStorage.getItem('ocunano_token')) {
      setWishlist([]);
      return;
    }
    setWishlistLoading(true);
    try {
      const items = await api.wishlist.list();
      setWishlist(items);
    } catch {
      setWishlist([]);
    } finally {
      setWishlistLoading(false);
    }
  }, []);

  const addToWishlist = useCallback(async (productId: number) => {
    try {
      await api.wishlist.add(productId);
      setWishlist((w) => {
        if (w.some((i) => i.product_id === productId)) return w;
        // We don't have the full product here; reload is safer
        return w;
      });
      await loadWishlist();
    } catch {
      // silently ignore
    }
  }, [wishlist, loadWishlist]);

  const removeFromWishlist = useCallback(async (productId: number) => {
    try {
      await api.wishlist.remove(productId);
      setWishlist((w) => w.filter((item) => item.product_id !== productId));
    } catch {
      // silently ignore
    }
  }, []);

  const checkWishlist = useCallback(async (productId: number) => {
    try {
      const res = await api.wishlist.check(productId);
      return res.inWishlist;
    } catch {
      return false;
    }
  }, []);

  const isInWishlist = useCallback((productId: number) => {
    return wishlist.some((w) => w.product_id === productId);
  }, [wishlist]);

  // Coupons
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [couponsLoading, setCouponsLoading] = useState(false);
  const [appliedCoupon, setAppliedCoupon] = useState<{ code: string; discount_percent: number; discount_amount: number; final_amount: number } | null>(null);

  const loadCoupons = useCallback(async () => {
    setCouponsLoading(true);
    try {
      const list = await api.coupons.list();
      setCoupons(list);
    } catch {
      setCoupons([]);
    } finally {
      setCouponsLoading(false);
    }
  }, []);

  const applyCoupon = useCallback(async (code: string, orderAmount: number) => {
    try {
      const res = await api.coupons.apply({ code, orderAmount });
      const coupon = { ...res, code };
      setAppliedCoupon(coupon);
      return coupon;
    } catch {
      setAppliedCoupon(null);
      return null;
    }
  }, []);

  const clearCoupon = useCallback(() => setAppliedCoupon(null), []);

  const value = useMemo(
    () => ({
      user, authLoading, login, register, logout, forgotPassword, resetPassword,
      cart, addToCart, removeFromCart, setQuantity, clearCart,
      cartCount, cartTotal,
      wishlist, wishlistLoading, loadWishlist, addToWishlist, removeFromWishlist, checkWishlist, isInWishlist,
      coupons, couponsLoading, loadCoupons, applyCoupon, appliedCoupon, clearCoupon
    }),
    [user, authLoading, login, register, logout, forgotPassword, resetPassword, cart, addToCart, removeFromCart, setQuantity, clearCart, cartCount, cartTotal, wishlist, wishlistLoading, loadWishlist, addToWishlist, removeFromWishlist, checkWishlist, isInWishlist, coupons, couponsLoading, loadCoupons, applyCoupon, appliedCoupon, clearCoupon]
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used within StoreProvider');
  return ctx;
}
