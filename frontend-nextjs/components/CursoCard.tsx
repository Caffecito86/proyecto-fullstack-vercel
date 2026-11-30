import Link from 'next/link';
import AddToCartButton from './AddToCartButton';
import type { Curso } from '@/services/types';

export default function CursoCard({ curso }: { curso: Curso }) {
  return (
    <article className="card">
      <span className="tag">{curso.categoria}</span>
      <h3>
        <Link href={`/cursos/${curso.id}`}>{curso.nombre}</Link>
      </h3>
      <p className="muted">{curso.docente || 'Docente por confirmar'} · {curso.creditos} créditos</p>
      <p className="muted">{curso.cupos > 0 ? `${curso.cupos} cupos disponibles` : 'Sin cupos'}</p>
      <div className="row" style={{ marginTop: 'auto', justifyContent: 'space-between' }}>
        <span className="price">S/ {curso.precio.toFixed(2)}</span>
        <AddToCartButton curso={curso} />
      </div>
    </article>
  );
}
