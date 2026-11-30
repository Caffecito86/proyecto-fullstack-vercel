'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { useCart } from '@/context/CartContext';

export default function Navbar() {
  const { usuario, logout, cargando } = useAuth();
  const { items } = useCart();
  const router = useRouter();

  const salir = () => {
    logout();
    router.push('/');
  };

  return (
    <nav className="nav">
      <div className="container">
        <Link href="/" className="brand">
          📚 Cursos Online
        </Link>
        <Link href="/">Catálogo</Link>
        <Link href="/carrito">Carrito ({items.length})</Link>
        {!cargando && usuario ? (
          <>
            <Link href="/mis-matriculas">Mis matrículas</Link>
            <span className="muted" style={{ color: '#a5b4fc' }}>
              {usuario.nombre}
            </span>
            <button className="btn sec sm" onClick={salir}>
              Cerrar sesión
            </button>
          </>
        ) : (
          !cargando && (
            <>
              <Link href="/login">Ingresar</Link>
              <Link href="/registro">Registrarse</Link>
            </>
          )
        )}
      </div>
    </nav>
  );
}
