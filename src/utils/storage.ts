import type { CartItem, OrderRecord, SavedProject } from '../types/print';

const KEYS = {
  cart: 'vp_india_cart_v1',
  projects: 'vp_india_projects_v1',
  orders: 'vp_india_orders_v1',
};

function safeRead<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function safeWrite<T>(key: string, value: T): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function loadCart(): CartItem[] {
  return safeRead<CartItem[]>(KEYS.cart, []);
}

export function saveCart(items: CartItem[]): void {
  safeWrite(KEYS.cart, items);
}

export function loadProjects(): SavedProject[] {
  return safeRead<SavedProject[]>(KEYS.projects, []);
}

export function saveProjects(projects: SavedProject[]): void {
  safeWrite(KEYS.projects, projects);
}

export function loadOrders(): OrderRecord[] {
  return safeRead<OrderRecord[]>(KEYS.orders, []);
}

export function saveOrders(orders: OrderRecord[]): void {
  safeWrite(KEYS.orders, orders);
}
