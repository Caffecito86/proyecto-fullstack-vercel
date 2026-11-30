import type { Metadata } from 'next';
import Link from 'next/link';
import AddToCartButton from '@/components/AddToCartButton';
import { obtenerCurso } from '@/services/api';

type Props = { params: { id: string } };

// SEO: título y descripción dinámicos por curso
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  try {
    const c = await obtenerCurso(params.id);
    return { title: c.nombre, description: c.descripcion || `Curso de ${c.categoria}` };
  } catch {
    return { title: 'Curso' };
  }
}

export default async function CursoPage({ params }: Props) {
  try {
    const c = await obtenerCurso(params.id);
    return (
      <article className="card" style={{ maxWidth: 700 }}>
        <Link href="/">← Volver al catálogo</Link>
        <span className="tag">{c.categoria}</span>
        <h1 style={{ margin: 0 }}>{c.nombre}</h1>
        <p>{c.descripcion || 'Sin descripción.'}</p>
        <p className="muted">
          Docente: {c.docente || 'por confirmar'} · {c.creditos} créditos · {c.cupos} cupos
        </p>
        <div className="row" style={{ justifyContent: 'space-between' }}>
          <span className="price">S/ {c.precio.toFixed(2)}</span>
          <AddToCartButton curso={c} />
        </div>
      </article>
    );
  } catch (e) {
    return (
      <>
        <div className="alert err">{e instanceof Error ? e.message : 'No se pudo cargar el curso'}</div>
        <Link href="/">← Volver al catálogo</Link>
      </>
    );
  }
}
