'use client';

import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import RequireAuth from '@/components/RequireAuth';
import { useAuth } from '@/context/AuthContext';
import { cancelarMatricula, mensajeError, obtenerMatricula } from '@/services/api';
import type { Matricula } from '@/services/types';

function Detalle() {
  const { id } = useParams<{ id: string }>();
  const { token } = useAuth();
  const [m, setM] = useState<Matricula | null>(null);
  const [error, setError] = useState('');
  const [ok, setOk] = useState('');

  useEffect(() => {
    if (!token) return;
    obtenerMatricula(token, id).then(setM).catch((e) => setError(mensajeError(e)));
  }, [token, id]);

  const cancelar = async () => {
    if (!token || !confirm('¿Cancelar esta matrícula?')) return;
    try {
      setM(await cancelarMatricula(token, id));
      setOk('Matrícula cancelada');
    } catch (e) {
      setError(mensajeError(e));
    }
  };

  return (
    <>
      <Link href="/mis-matriculas">← Mis matrículas</Link>
      <h1>Detalle de matrícula</h1>
      {error && <div className="alert err">{error}</div>}
      {ok && <div className="alert ok">{ok}</div>}
      {m && (
        <div className="card" style={{ maxWidth: 650 }}>
          <div className="row" style={{ justifyContent: 'space-between' }}>
            <span className="muted">{new Date(m.createdAt).toLocaleString('es-PE')}</span>
            <span className={`badge b-${m.estado}`}>{m.estado}</span>
          </div>
          <ul>
            {m.items.map((i) => (
              <li key={i.curso}>
                {i.nombre} — S/ {i.precio.toFixed(2)}
              </li>
            ))}
          </ul>
          <strong className="price">Total: S/ {m.total.toFixed(2)}</strong>
          {m.estado === 'pendiente' && (
            <button className="btn danger" style={{ alignSelf: 'flex-start' }} onClick={cancelar}>
              Cancelar matrícula
            </button>
          )}
        </div>
      )}
    </>
  );
}

export default function DetallePage() {
  return (
    <RequireAuth>
      <Detalle />
    </RequireAuth>
  );
}
