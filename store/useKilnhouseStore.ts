"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { beers, packPrice } from "@/data/beers";

export type Cart = Record<string, number>;
export type PackLine = { id: string; items: string[]; quantity: number };

const MAX_QUANTITY = 999;
const productById = new Map(beers.map((beer) => [beer.id as string, beer]));
const isBeerId = (id: unknown): id is string => typeof id === "string" && productById.has(id);
const validQuantity = (quantity: unknown): quantity is number => Number.isSafeInteger(quantity) && (quantity as number) > 0 && (quantity as number) <= MAX_QUANTITY;
const packKey = (items: string[]) => [...items].sort().join("|");

export function packSubtotal(items: string[]) {
  return items.reduce((total, id) => total + (productById.get(id)?.price ?? 0), 0);
}

export function cartTotals(cart: Cart, packs: PackLine[]) {
  const singleCount = Object.values(cart).reduce((count, quantity) => count + quantity, 0);
  const singlesTotal = Object.entries(cart).reduce((total, [id, quantity]) => total + (productById.get(id)?.price ?? 0) * quantity, 0);
  return packs.reduce((result, pack) => {
    const regular = packSubtotal(pack.items) * pack.quantity;
    const final = packPrice(packSubtotal(pack.items)) * pack.quantity;
    return { count: result.count + 6 * pack.quantity, regular: result.regular + regular, total: result.total + final, savings: result.savings + regular - final };
  }, { count: singleCount, regular: singlesTotal, total: singlesTotal, savings: 0 });
}

function sanitizeCart(value: unknown): Cart {
  if (!value || typeof value !== "object" || Array.isArray(value)) return {};
  return Object.fromEntries(Object.entries(value).filter(([id, quantity]) => isBeerId(id) && validQuantity(quantity))) as Cart;
}

function sanitizePacks(value: unknown): PackLine[] {
  if (!Array.isArray(value)) return [];
  const merged = new Map<string, PackLine>();
  for (const input of value) {
    if (!input || typeof input !== "object") continue;
    const { items, quantity } = input as { items?: unknown; quantity?: unknown };
    if (!Array.isArray(items) || items.length !== 6 || !items.every(isBeerId) || !validQuantity(quantity)) continue;
    const canonicalItems = [...items].sort();
    const id = packKey(canonicalItems);
    const previous = merged.get(id);
    merged.set(id, { id, items: canonicalItems, quantity: Math.min(MAX_QUANTITY, (previous?.quantity ?? 0) + quantity) });
  }
  return [...merged.values()];
}

type State = {
  active: number;
  direction: 1 | -1;
  cart: Cart;
  packs: PackLine[];
  toast: string | null;
  cartOpen: boolean;
  setActive: (index: number, direction?: 1 | -1) => void;
  next: (direction: 1 | -1) => void;
  add: (id: string, quantity?: number, quiet?: boolean) => void;
  addPack: (items: string[]) => boolean;
  setQuantity: (id: string, quantity: number) => void;
  setPackQuantity: (id: string, quantity: number) => void;
  clear: () => void;
  setToast: (message: string | null) => void;
  setCartOpen: (open: boolean) => void;
};

export const useKilnhouseStore = create<State>()(persist((set, get) => ({
  active: 0, direction: 1, cart: {}, packs: [], toast: null, cartOpen: false,
  setActive: (next, suppliedDirection) => {
    if (!Number.isInteger(next)) return;
    const size = beers.length;
    const target = ((next % size) + size) % size;
    const current = get().active;
    const forward = (target - current + size) % size;
    set({ active: target, direction: suppliedDirection ?? (forward === 0 || forward <= size / 2 ? 1 : -1) });
  },
  next: (direction) => get().setActive(get().active + direction, direction),
  add: (id, quantity = 1, quiet = false) => {
    if (!isBeerId(id) || !validQuantity(quantity)) return;
    set((state) => ({ cart: { ...state.cart, [id]: Math.min(MAX_QUANTITY, (state.cart[id] ?? 0) + quantity) }, toast: quiet ? state.toast : `${productById.get(id)!.name} added to the cart` }));
  },
  addPack: (items) => {
    if (items.length !== 6 || !items.every(isBeerId)) return false;
    const canonicalItems = [...items].sort();
    const id = packKey(canonicalItems);
    const existing = get().packs.find((pack) => pack.id === id);
    if (existing && existing.quantity >= MAX_QUANTITY) return false;
    set((state) => ({ packs: existing ? state.packs.map((pack) => pack.id === id ? { ...pack, quantity: pack.quantity + 1 } : pack) : [...state.packs, { id, items: canonicalItems, quantity: 1 }] }));
    return true;
  },
  setQuantity: (id, quantity) => {
    if (!isBeerId(id) || !Number.isSafeInteger(quantity) || quantity > MAX_QUANTITY) return;
    set((state) => {
      const cart = { ...state.cart };
      if (quantity <= 0) delete cart[id]; else cart[id] = quantity;
      return { cart };
    });
  },
  setPackQuantity: (id, quantity) => {
    if (!Number.isSafeInteger(quantity) || quantity > MAX_QUANTITY) return;
    set((state) => ({ packs: quantity <= 0 ? state.packs.filter((pack) => pack.id !== id) : state.packs.map((pack) => pack.id === id ? { ...pack, quantity } : pack) }));
  },
  clear: () => set({ cart: {}, packs: [] }),
  setToast: (toast) => set({ toast }),
  setCartOpen: (cartOpen) => set({ cartOpen }),
}), {
  name: "kilnhouse-cart-v1",
  version: 1,
  partialize: (state) => ({ cart: state.cart, packs: state.packs }),
  migrate: (persisted) => {
    const value = persisted && typeof persisted === "object" ? persisted as Partial<State> : {};
    return { cart: sanitizeCart(value.cart), packs: sanitizePacks(value.packs) } as State;
  },
  merge: (persisted, current) => {
    const value = persisted && typeof persisted === "object" ? persisted as Partial<State> : {};
    return { ...current, cart: sanitizeCart(value.cart), packs: sanitizePacks(value.packs) };
  },
}));
