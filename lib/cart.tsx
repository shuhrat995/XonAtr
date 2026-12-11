"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";

export type CartLine = {
  productId: string;
  slug: string;
  name: string;
  ml: number;
  price: number;
  qty: number;
  image?: string;
};

type CartContextValue = {
  items: CartLine[];
  ready: boolean;
  count: number;
  total: number;
  add: (line: Omit<CartLine, "qty">, qty?: number) => void;
  remove: (productId: string, ml: number) => void;
  setQty: (productId: string, ml: number, qty: number) => void;
  clear: () => void;
};

const CartContext = createContext<CartContextValue | null>(null);
const KEY = "xonatir.cart.v1";

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartLine[]>([]);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) setItems(JSON.parse(raw) as CartLine[]);
    } catch {
      /* ignore */
    }
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    localStorage.setItem(KEY, JSON.stringify(items));
  }, [items, ready]);

  const add = useCallback((line: Omit<CartLine, "qty">, qty = 1) => {
    setItems((prev) => {
      const index = prev.findIndex((l) => l.productId === line.productId && l.ml === line.ml);
      if (index >= 0) {
        const next = [...prev];
        next[index] = { ...next[index], qty: next[index].qty + qty };
        return next;
      }
      return [...prev, { ...line, qty }];
    });
  }, []);

  const remove = useCallback((productId: string, ml: number) => {
    setItems((prev) => prev.filter((l) => !(l.productId === productId && l.ml === ml)));
  }, []);

  const setQty = useCallback((productId: string, ml: number, qty: number) => {
    setItems((prev) =>
      prev
        .map((l) => (l.productId === productId && l.ml === ml ? { ...l, qty: Math.max(1, qty) } : l))
        .filter((l) => l.qty > 0),
    );
  }, []);

  const clear = useCallback(() => setItems([]), []);

  const value = useMemo<CartContextValue>(
    () => ({
      items,
      ready,
      count: items.reduce((s, l) => s + l.qty, 0),
      total: items.reduce((s, l) => s + l.qty * l.price, 0),
      add,
      remove,
      setQty,
      clear,
    }),
    [items, ready, add, remove, setQty, clear],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used inside CartProvider");
  return ctx;
}
