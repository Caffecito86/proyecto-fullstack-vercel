import type { AuthResponse, Curso, Matricula } from './types';

export const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api';

export class ApiError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}

interface Opciones extends Omit<RequestInit, 'body'> {
  token?: string | null;
  body?: unknown;
}

/** Cliente HTTP central: agrega el JWT y avisa a la app cuando el token venció (401). */
export async function apiFetch<T>(ruta: string, { token, body, headers, ...resto }: Opciones = {}): Promise<T> {
  let res: Response;
  try {
    res = await fetch(`${API_URL}${ruta}`, {
      ...resto,
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...headers
      },
      body: body !== undefined ? JSON.stringify(body) : undefined
    });
  } catch {
    throw new ApiError(0, 'No se pudo conectar con el servidor');
  }

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    if (res.status === 401 && token && typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('auth:expired'));
    }
    throw new ApiError(res.status, data?.message || 'Ocurrió un error inesperado');
  }
  return data as T;
}

export const mensajeError = (e: unknown): string => (e instanceof Error ? e.message : 'Ocurrió un error inesperado');

// ---------- Auth ----------
export const loginApi = (correo: string, password: string) =>
  apiFetch<AuthResponse>('/auth/login', { method: 'POST', body: { correo, password } });

export const registroApi = (nombre: string, correo: string, password: string) =>
  apiFetch<AuthResponse>('/auth/register', { method: 'POST', body: { nombre, correo, password } });

// ---------- Cursos (públicos) ----------
export const listarCursos = (params: { q?: string; categoria?: string } = {}, revalidate = 30) => {
  const qs = new URLSearchParams();
  if (params.q) qs.set('q', params.q);
  if (params.categoria) qs.set('categoria', params.categoria);
  const sufijo = qs.toString() ? `?${qs}` : '';
  return apiFetch<Curso[]>(`/cursos${sufijo}`, { next: { revalidate } } as RequestInit);
};

export const listarCategorias = () => apiFetch<string[]>('/cursos/categorias', { next: { revalidate: 60 } } as RequestInit);

export const obtenerCurso = (id: string) => apiFetch<Curso>(`/cursos/${id}`, { next: { revalidate: 30 } } as RequestInit);

// ---------- Matrículas (cliente autenticado) ----------
export const crearMatricula = (token: string, cursos: string[]) =>
  apiFetch<Matricula>('/matriculas', { method: 'POST', token, body: { cursos } });

export const misMatriculas = (token: string) => apiFetch<Matricula[]>('/matriculas/mias', { token, cache: 'no-store' });

export const obtenerMatricula = (token: string, id: string) =>
  apiFetch<Matricula>(`/matriculas/${id}`, { token, cache: 'no-store' });

export const cancelarMatricula = (token: string, id: string) =>
  apiFetch<Matricula>(`/matriculas/${id}/estado`, { method: 'PATCH', token, body: { estado: 'cancelada' } });
