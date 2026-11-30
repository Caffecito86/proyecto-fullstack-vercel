'use client';

import { useCart } from '@/context/CartContext';
import type { Curso } from '@/services/types';

export default function AddToCartButton({ curso }: { curso: Curso }) {
  const { agregar, quitar, contiene } = useCart();
  const enCarrito = contiene(curso.id);

  if (curso.cupos <= 0) {
    return (
      <button className="btn" disabled>
        Sin cupos
      </button>
    );
  }
  return enCarrito ? (
    <button className="btn sec" onClick={() => quitar(curso.id)}>
      Quitar del carrito
    </button>
  ) : (
    <button className="btn" onClick={() => agregar(curso)}>
      Agregar al carrito
    </button>
  );
}
