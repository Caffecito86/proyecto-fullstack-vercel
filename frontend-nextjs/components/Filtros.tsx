'use client';

import { useRouter } from 'next/navigation';
import { useState, type FormEvent } from 'react';

export default function Filtros({ categorias, q, categoria }: { categorias: string[]; q: string; categoria: string }) {
  const router = useRouter();
  const [texto, setTexto] = useState(q);
  const [cat, setCat] = useState(categoria);

  const aplicar = (e?: FormEvent, nuevaCat = cat) => {
    e?.preventDefault();
    const p = new URLSearchParams();
    if (texto.trim()) p.set('q', texto.trim());
    if (nuevaCat) p.set('categoria', nuevaCat);
    router.push(p.toString() ? `/?${p}` : '/');
  };

  return (
    <form className="filters" onSubmit={aplicar}>
      <input placeholder="Buscar curso o docente..." value={texto} onChange={(e) => setTexto(e.target.value)} />
      <select
        value={cat}
        onChange={(e) => {
          setCat(e.target.value);
          aplicar(undefined, e.target.value);
        }}
      >
        <option value="">Todas las categorías</option>
        {categorias.map((c) => (
          <option key={c} value={c}>
            {c}
          </option>
        ))}
      </select>
      <button className="btn">Buscar</button>
    </form>
  );
}
