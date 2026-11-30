import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { Rol, Usuario } from '../models/models';

@Injectable({ providedIn: 'root' })
export class UsuarioService {
  private http = inject(HttpClient);
  private url = `${environment.apiUrl}/usuarios`;

  listar(): Observable<Usuario[]> {
    return this.http.get<Usuario[]>(this.url);
  }

  crear(u: { nombre: string; correo: string; password: string; rol: Rol }): Observable<Usuario> {
    return this.http.post<Usuario>(this.url, u);
  }

  actualizar(id: string, cambios: Partial<Pick<Usuario, 'nombre' | 'rol' | 'activo'>>): Observable<Usuario> {
    return this.http.put<Usuario>(`${this.url}/${id}`, cambios);
  }

  eliminar(id: string): Observable<{ message: string }> {
    return this.http.delete<{ message: string }>(`${this.url}/${id}`);
  }
}
