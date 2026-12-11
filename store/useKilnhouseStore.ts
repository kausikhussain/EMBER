"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { beers } from "@/data/beers";

type Cart = Record<string, number>;
type State = {
  active: number;
  direction: 1 | -1;
  cart: Cart;
  toast: string | null;
  cartOpen: boolean;
  setActive: (index: number, direction?: 1 | -1) => void;
  next: (direction: 1 | -1) => void;
  add: (id: string, quantity?: number, quiet?: boolean) => void;
  setQuantity: (id: string, quantity: number) => void;
  clear: () => void;
  setToast: (message: string | null) => void;
  setCartOpen: (open: boolean) => void;
};

export const useKilnhouseStore = create<State>()(persist((set, get) => ({
  active: 0, direction: 1, cart: {}, toast: null, cartOpen: false,
  setActive: (next, suppliedDirection) => {
    const size = beers.length;
    const target = ((next % size) + size) % size;
    const current = get().active;
    const forward = (target - current + size) % size;
    set({ active: target, direction: suppliedDirection ?? (forward === 0 || forward <= size / 2 ? 1 : -1) });
  },
  next: (direction) => get().setActive(get().active + direction, direction),
  add: (id, quantity = 1, quiet = false) => set((state) => ({ cart: { ...state.cart, [id]: (state.cart[id] ?? 0) + quantity }, toast: quiet ? state.toast : `${beers.find((beer) => beer.id === id)?.name ?? "Can"} added to the cart` })),
  setQuantity: (id, quantity) => set((state) => {
    const cart = { ...state.cart };
    if (quantity <= 0) delete cart[id]; else cart[id] = quantity;
    return { cart };
  }),
  clear: () => set({ cart: {} }),
  setToast: (toast) => set({ toast }),
  setCartOpen: (cartOpen) => set({ cartOpen }),
}), { name: "kilnhouse-cart-v1", partialize: (state) => ({ cart: state.cart }) }));
