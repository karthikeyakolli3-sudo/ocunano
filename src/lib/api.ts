const rawApi = (import.meta.env.VITE_API_URL as string) || 'http://localhost:4000/api';
// Render's fromService env gives just the host (e.g. "ocunano-backend.onrender.com");
// normalize any host-only value to a full URL with /api.
const API_BASE = /^https?:\/\//.test(rawApi) ? rawApi : `https://${rawApi.replace(/\/$/, '')}/api`;

export type User = {
  id: number;
  name: string;
  email: string;
  role: string;
};

export type Product = {
  id: number;
  name: string;
  slug: string;
  category: string;
  description: string;
  mrp: number;
  price: number;
  stock: number;
  dosage: string;
  usage_instructions: string;
  image_url: string;
  active: boolean;
  discount_percent: number;
};

export type OrderItem = {
  product_id: number;
  product_name: string;
  price: number;
  quantity: number;
};

export type Order = {
  id: number;
  order_number: string;
  status: string;
  payment_status: string;
  payment_method: string;
  subtotal: number;
  shipping_fee: number;
  total: number;
  shipping_name: string;
  shipping_email: string;
  created_at: string;
  items: OrderItem[];
};

function getToken(): string | null {
  return localStorage.getItem('ocunano_token');
}

export function setToken(token: string | null) {
  if (token) localStorage.setItem('ocunano_token', token);
  else localStorage.removeItem('ocunano_token');
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string>)
  };
  const token = getToken();
  if (token) headers.Authorization = `Bearer ${token}`;
  const res = await fetch(`${API_BASE}${path}`, { ...options, headers });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error((data as { error?: string }).error || `Request failed (${res.status})`);
  }
  return data as T;
}

export const api = {
  auth: {
    register: (body: { name: string; email: string; password: string }) =>
      request<{ token: string; user: User }>('/auth/register', { method: 'POST', body: JSON.stringify(body) }),
    login: (body: { email: string; password: string }) =>
      request<{ token: string; user: User }>('/auth/login', { method: 'POST', body: JSON.stringify(body) }),
    me: () => request<{ user: User }>('/auth/me')
  },
  products: {
    list: () => request<Product[]>('/products'),
    listAll: () => request<Product[]>('/products?all=1'),
    get: (slug: string) => request<Product>(`/products/${slug}`),
    create: (body: Partial<Product>) =>
      request<Product>('/products', { method: 'POST', body: JSON.stringify(body) }),
    update: (id: number, body: Partial<Product>) =>
      request<Product>(`/products/${id}`, { method: 'PUT', body: JSON.stringify(body) }),
    remove: (id: number) => request<{ ok: boolean }>(`/products/${id}`, { method: 'DELETE' })
  },
  orders: {
    create: (body: {
      items: { productId: number; quantity: number }[];
      shipping: {
        name: string; phone: string; email: string; address: string;
        city: string; state: string; pincode: string;
      };
    }) => request<{ order: Order; razorpay: { orderId: string; keyId: string } | null }>('/orders', {
      method: 'POST',
      body: JSON.stringify(body)
    }),
    verify: (id: number, body: { paymentId?: string; razorpayOrderId?: string }) =>
      request<{ ok: boolean }>(`/orders/${id}/verify`, { method: 'POST', body: JSON.stringify(body) }),
    mine: () => request<Order[]>('/orders/mine')
  },
  admin: {
    stats: () => request<{ customers: number; orders: number; revenue: number; products: number; lowStock: number }>('/admin/stats'),
    customers: () => request<Record<string, unknown>[]>('/admin/customers'),
    orders: () => request<Order[]>('/orders/all')
  },
  contact: {
    send: (body: { name: string; email: string; subject: string; message: string }) =>
      request<{ ok: boolean; message: string }>('/contact', { method: 'POST', body: JSON.stringify(body) })
  }
};
