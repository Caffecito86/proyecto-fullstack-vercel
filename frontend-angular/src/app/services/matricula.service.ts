import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { EstadoMatricula, Matricula } from '../models/models';

@Injectable({ providedIn: 'root' })
export class MatriculaService {
  private http = inject(HttpClient);
  private url = `${environment.apiUrl}/matriculas`;

  listar(estado = ''): Observable<Matricula[]> {
    const params = estado ? new HttpParams().set('estado', estado) : new HttpParams();
    return this.http.get<Matricula[]>(this.url, { params });
  }

  cambiarEstado(id: string, estado: EstadoMatricula): Observable<Matricula> {
    return this.http.patch<Matricula>(`${this.url}/${id}/estado`, { estado });
  }
}
