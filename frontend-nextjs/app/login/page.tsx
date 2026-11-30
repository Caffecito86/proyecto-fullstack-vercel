'use client';

import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Suspense, useState, type FormEvent } from 'react';
import { useAuth } from '@/context/AuthContext';
import { mensajeError } from '@/services/api';

function LoginForm() {
  const { login } = useAuth();
  const router = useRouter();
  const expirada = useSearchParams().get('expirada');
  const [correo, setCorreo] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [enviando, setEnviando] = useState(false);

  const enviar = async (e: FormEvent) => {
    e.preventDefault();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo)) return setError('Ingresa un correo válido');
    if (!password) return setError('La contraseña es obligatoria');
    setEnviando(true);
    setError('');
    try {
      await login(correo, password);
      router.push('/');
    } catch (err) {
      setError(mensajeError(err));
      setEnviando(false);
    }
  };

  return (
    <form className="form" onSubmit={enviar}>
      <h1 style={{ margin: 0 }}>Iniciar sesión</h1>
      {expirada && <div className="alert warn">Tu sesión expiró. Vuelve a iniciar sesión.</div>}
      {error && <div className="alert err">{error}</div>}
      <label>
        Correo
        <input type="email" value={correo} onChange={(e) => setCorreo(e.target.value)} autoComplete="username" />
      </label>
      <label>
        Contraseña
        <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" />
      </label>
      <button className="btn" disabled={enviando}>
        {enviando ? 'Ingresando...' : 'Ingresar'}
      </button>
      <p className="muted">
        ¿No tienes cuenta? <Link href="/registro">Regístrate</Link>
      </p>
    </form>
  );
}

export default function LoginPage() {
  // useSearchParams requiere Suspense en el build de producción
  return (
    <Suspense fallback={<p className="muted">Cargando...</p>}>
      <LoginForm />
    </Suspense>
  );
}
