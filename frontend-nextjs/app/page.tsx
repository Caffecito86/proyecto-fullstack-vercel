import CursoCard from '@/components/CursoCard';
import Filtros from '@/components/Filtros';
import { listarCategorias, listarCursos } from '@/services/api';
import type { Curso } from '@/services/types';

// ISR: la página se regenera en el servidor como máximo cada 30 s (ver services/api.ts)
export default async function Home({ searchParams }: { searchParams: { q?: string; categoria?: string } }) {
  const q = searchParams.q ?? '';
  const categoria = searchParams.categoria ?? '';

  let cursos: Curso[] = [];
  let categorias: string[] = [];
  let error = '';
  try {
    [cursos, categorias] = await Promise.all([listarCursos({ q, categoria }), listarCategorias()]);
  } catch (e) {
    error = e instanceof Error ? e.message : 'No se pudo cargar el catálogo';
  }

  return (
    <>
      <h1>Catálogo de cursos</h1>
      <Filtros categorias={categorias} q={q} categoria={categoria} />
      {error && <div className="alert err">{error}</div>}
      <div className="grid">
        {cursos.map((c) => (
          <CursoCard key={c.id} curso={c} />
        ))}
      </div>
      {!error && cursos.length === 0 && <p className="muted">No se encontraron cursos.</p>}
    </>
  );
}
