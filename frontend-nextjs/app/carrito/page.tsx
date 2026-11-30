'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useCart } from '@/context/CartContext';
import { crearMatricula, mensajeError } from '@/services/api';

export default function CarritoPage() {
  const { items, total, quitar, vaciar } = useCart();
  const { token, usuario } = useAuth();
  const router = useRouter();
  const [error, setError] = useState('');
  const [enviando, setEnviando] = useState(false);

  const confirmar = async () => {
    if (!token) return router.push('/login');
    setEnviando(true);
    setError('');
    try {
      const m = await crearMatricula(token, items.map((c) => c.id));
      vaciar();
      router.push(`/mis-matriculas/${m.id}`);
    } catch (e) {
      setError(mensajeError(e));
      setEnviando(false);
    }
  };

  if (items.length === 0) {
    return (
      <>
        <h1>Carrito</h1>
        <p className="muted">Tu carrito está vacío.</p>
        <Link href="/">Ver catálogo</Link>
      </>
    );
  }

  return (
    <>
      <h1>Carrito</h1>
      {error && <div className="alert err">{error}</div>}
      {usuario?.rol === 'admin' && <div className="alert warn">Los administradores no pueden matricularse; usa una cuenta de cliente.</div>}
      <table>
        <thead>
          <tr>
            <th>Curso</th>
            <th>Precio</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          {items.map((c) => (
            <tr key={c.id}>
              <td>{c.nombre}</td>
              <td>S/ {c.precio.toFixed(2)}</td>
              <td>
                <button className="btn sm danger" onClick={() => quitar(c.id)}>
                  Quitar
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <div className="row" style={{ justifyContent: 'space-between', marginTop: '1rem' }}>
        <strong className="price">Total: S/ {total.toFixed(2)}</strong>
        <button className="btn" onClick={confirmar} disabled={enviando || usuario?.rol === 'admin'}>
          {enviando ? 'Procesando...' : token ? 'Confirmar matrícula' : 'Inicia sesión para matricularte'}
        </button>
      </div>
    </>
  );
}
