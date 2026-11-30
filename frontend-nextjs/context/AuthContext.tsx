'use client';

import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { useRouter } from 'next/navigation';
import { loginApi, registroApi } from '@/services/api';
import type { Usuario } from '@/services/types';

interface AuthCtx {
  usuario: Usuario | null;
  token: string | null;
  cargando: boolean; // true mientras se restaura la sesión desde localStorage
  login: (correo: string, password: string) => Promise<void>;
  registrar: (nombre: string, correo: string, password: string) => Promise<void>;
  logout: () => void;
}

const Ctx = createContext<AuthCtx | null>(null);
const KEY = 'tienda_sesion';

/** Lee la fecha de expiración (exp) del JWT. */
function expiracion(token: string): number | null {
  try {
    const payload = JSON.parse(atob(token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')));
    return typeof payload.exp === 'number' ? payload.exp * 1000 : null;
  } catch {
    return null;
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const [usuario, setUsuario] = useState<Usuario | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [cargando, setCargando] = useState(true);
  const temporizador = useRef<ReturnType<typeof setTimeout>>();

  const logout = useCallback(() => {
    localStorage.removeItem(KEY);
    setUsuario(null);
    setToken(null);
    if (temporizador.current) clearTimeout(temporizador.current);
  }, []);

  // Cierra la sesión automáticamente cuando el token expira.
  const programarExpiracion = useCallback(
    (t: string) => {
      if (temporizador.current) clearTimeout(temporizador.current);
      const exp = expiracion(t);
      if (!exp) return;
      const restante = exp - Date.now();
      if (restante <= 0) return logout();
      temporizador.current = setTimeout(() => {
        logout();
        router.push('/login?expirada=1');
      }, Math.min(restante, 2_147_000_000));
    },
    [logout, router]
  );

  const guardarSesion = useCallback(
    (t: string, u: Usuario) => {
      localStorage.setItem(KEY, JSON.stringify({ token: t, usuario: u }));
      setToken(t);
      setUsuario(u);
      programarExpiracion(t);
    },
    [programarExpiracion]
  );

  // Restaurar sesión
  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) {
        const { token: t, usuario: u } = JSON.parse(raw) as { token: string; usuario: Usuario };
        const exp = expiracion(t);
        if (exp && exp > Date.now()) {
          setToken(t);
          setUsuario(u);
          programarExpiracion(t);
        } else {
          localStorage.removeItem(KEY);
        }
      }
    } catch {
      localStorage.removeItem(KEY);
    }
    setCargando(false);
    return () => {
      if (temporizador.current) clearTimeout(temporizador.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // El servicio de API emite este evento cuando el backend responde 401
  useEffect(() => {
    const alExpirar = () => {
      logout();
      router.push('/login?expirada=1');
    };
    window.addEventListener('auth:expired', alExpirar);
    return () => window.removeEventListener('auth:expired', alExpirar);
  }, [logout, router]);

  const login = async (correo: string, password: string) => {
    const r = await loginApi(correo, password);
    guardarSesion(r.token, r.usuario);
  };

  const registrar = async (nombre: string, correo: string, password: string) => {
    const r = await registroApi(nombre, correo, password);
    guardarSesion(r.token, r.usuario);
  };

  return <Ctx.Provider value={{ usuario, token, cargando, login, registrar, logout }}>{children}</Ctx.Provider>;
}

export function useAuth() {
  const c = useContext(Ctx);
  if (!c) throw new Error('useAuth debe usarse dentro de <AuthProvider>');
  return c;
}
