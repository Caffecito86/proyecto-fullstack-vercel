'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState, type FormEvent } from 'react';
import { useAuth } from '@/context/AuthContext';
import { mensajeError } from '@/services/api';

export default function RegistroPage() {
  const { registrar } = useAuth();
  const router = useRouter();
  const [nombre, setNombre] = useState('');
  const [correo, setCorreo] = useState('');
  const [password, setPassword] = useState('');
  const [errores, setErrores] = useState<Record<string, string>>({});
  const [error, setError] = useState('');
  const [enviando, setEnviando] = useState(false);

  const validar = () => {
    const e: Record<string, string> = {};
    if (nombre.trim().length < 2) e.nombre = 'Mínimo 2 caracteres';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo)) e.correo = 'Correo no válido';
    if (password.length < 8 || !/[A-Za-z]/.test(password) || !/\d/.test(password)) {
      e.password = 'Mínimo 8 caracteres, con letras y números';
    }
    setErrores(e);
    return Object.keys(e).length === 0;
  };

  const enviar = async (ev: FormEvent) => {
    ev.preventDefault();
    if (!validar()) return;
    setEnviando(true);
    setError('');
    try {
      await registrar(nombre.trim(), correo, password);
      router.push('/');
    } catch (err) {
      setError(mensajeError(err));
      setEnviando(false);
    }
  };

  return (
    <form className="form" onSubmit={enviar}>
      <h1 style={{ margin: 0 }}>Crear cuenta</h1>
      {error && <div className="alert err">{error}</div>}
      <label>
        Nombre
        <input value={nombre} onChange={(e) => setNombre(e.target.value)} />
        {errores.nombre && <span className="field-error">{errores.nombre}</span>}
      </label>
      <label>
        Correo
        <input type="email" value={correo} onChange={(e) => setCorreo(e.target.value)} />
        {errores.correo && <span className="field-error">{errores.correo}</span>}
      </label>
      <label>
        Contraseña
        <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="new-password" />
        {errores.password && <span className="field-error">{errores.password}</span>}
      </label>
      <button className="btn" disabled={enviando}>
        {enviando ? 'Creando...' : 'Registrarme'}
      </button>
      <p className="muted">
        ¿Ya tienes cuenta? <Link href="/login">Inicia sesión</Link>
      </p>
    </form>
  );
}
