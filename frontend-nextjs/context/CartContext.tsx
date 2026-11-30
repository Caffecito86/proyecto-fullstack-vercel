'use client';

import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import type { Curso } from '@/services/types';

interface CartCtx {
  items: Curso[];
  total: number;
  agregar: (c: Curso) => void;
  quitar: (id: string) => void;
  vaciar: () => void;
  contiene: (id: string) => boolean;
}

const Ctx = createContext<CartCtx | null>(null);
const KEY = 'tienda_carrito';

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<Curso[]>([]);
  const [listo, setListo] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) setItems(JSON.parse(raw));
    } catch {
      /* carrito corrupto: se ignora */
    }
    setListo(true);
  }, []);

  useEffect(() => {
    if (listo) localStorage.setItem(KEY, JSON.stringify(items));
  }, [items, listo]);

  const value: CartCtx = {
    items,
    total: items.reduce((s, c) => s + c.precio, 0),
    agregar: (c) => setItems((prev) => (prev.some((p) => p.id === c.id) ? prev : [...prev, c])),
    quitar: (id) => setItems((prev) => prev.filter((p) => p.id !== id)),
    vaciar: () => setItems([]),
    contiene: (id) => items.some((p) => p.id === id)
  };

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useCart() {
  const c = useContext(Ctx);
  if (!c) throw new Error('useCart debe usarse dentro de <CartProvider>');
  return c;
}
