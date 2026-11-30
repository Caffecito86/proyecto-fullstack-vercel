import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { Curso, CursoPayload } from '../models/models';

@Injectable({ providedIn: 'root' })
export class CursoService {
  private http = inject(HttpClient);
  private url = `${environment.apiUrl}/cursos`;

  listar(q = '', categoria = ''): Observable<Curso[]> {
    let params = new HttpParams().set('todos', 'true');
    if (q) params = params.set('q', q);
    if (categoria) params = params.set('categoria', categoria);
    return this.http.get<Curso[]>(this.url, { params });
  }

  categorias(): Observable<string[]> {
    return this.http.get<string[]>(`${this.url}/categorias`);
  }

  obtener(id: string): Observable<Curso> {
    return this.http.get<Curso>(`${this.url}/${id}`);
  }

  crear(c: CursoPayload): Observable<Curso> {
    return this.http.post<Curso>(this.url, c);
  }

  actualizar(id: string, c: CursoPayload): Observable<Curso> {
    return this.http.put<Curso>(`${this.url}/${id}`, c);
  }

  eliminar(id: string): Observable<{ message: string }> {
    return this.http.delete<{ message: string }>(`${this.url}/${id}`);
  }
}
