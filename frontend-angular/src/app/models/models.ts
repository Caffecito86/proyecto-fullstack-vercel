export type Rol = 'admin' | 'cliente';
export type EstadoMatricula = 'pendiente' | 'confirmada' | 'completada' | 'cancelada';

export interface Usuario {
  id: string;
  nombre: string;
  correo: string;
  rol: Rol;
  activo: boolean;
  createdAt?: string;
}

export interface Curso {
  id: string;
  nombre: string;
  descripcion: string;
  categoria: string;
  docente: string;
  creditos: number;
  precio: number;
  cupos: number;
  activo: boolean;
}
export type CursoPayload = Omit<Curso, 'id'>;

export interface ItemMatricula {
  curso: string;
  nombre: string;
  precio: number;
}

export interface Matricula {
  id: string;
  usuario: { id: string; nombre: string; correo: string };
  items: ItemMatricula[];
  total: number;
  estado: EstadoMatricula;
  createdAt: string;
}

export interface AuthResponse {
  token: string;
  usuario: Usuario;
}

export interface DashboardStats {
  usuarios: number;
  cursos: number;
  matriculas: number;
  ingresos: number;
  matriculasPorEstado: Partial<Record<EstadoMatricula, number>>;
  recientes: Matricula[];
}
