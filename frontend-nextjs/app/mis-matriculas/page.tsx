'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import RequireAuth from '@/components/RequireAuth';
import { useAuth } from '@/context/AuthContext';
import { mensajeError, misMatriculas } from '@/services/api';
import type { Matricula } from '@/services/types';

function Historial() {
  const { token } = useAuth();
  const [lista, setLista] = useState<Matricula[] | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!token) return;
    misMatriculas(token).then(setLista).catch((e) => setError(mensajeError(e)));
  }, [token]);

  return (
    <>
      <h1>Mis matrículas</h1>
      {error && <div className="alert err">{error}</div>}
      {!lista && !error && <p className="muted">Cargando...</p>}
      {lista && lista.length === 0 && <p className="muted">Aún no tienes matrículas. <Link href="/">Ver catálogo</Link></p>}
      {lista && lista.length > 0 && (
        <table>
          <thead>
            <tr>
              <th>Fecha</th>
              <th>Cursos</th>
              <th>Total</th>
              <th>Estado</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {lista.map((m) => (
              <tr key={m.id}>
                <td>{new Date(m.createdAt).toLocaleString('es-PE')}</td>
                <td>{m.items.map((i) => i.nombre).join(', ')}</td>
                <td>S/ {m.total.toFixed(2)}</td>
                <td>
                  <span className={`badge b-${m.estado}`}>{m.estado}</span>
                </td>
                <td>
                  <Link href={`/mis-matriculas/${m.id}`}>Ver detalle</Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </>
  );
}

export default function MisMatriculasPage() {
  return (
    <RequireAuth>
      <Historial />
    </RequireAuth>
  );
}
