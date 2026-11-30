import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Router } from '@angular/router';
import { BehaviorSubject, Observable, tap } from 'rxjs';
import { environment } from '../../environments/environment';
import { AuthResponse, Usuario } from '../models/models';

const TOKEN_KEY = 'admin_token';
const USER_KEY = 'admin_user';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private http = inject(HttpClient);
  private router = inject(Router);

  private usuarioSubject = new BehaviorSubject<Usuario | null>(this.leerUsuario());
  usuario$ = this.usuarioSubject.asObservable();

  login(correo: string, password: string): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${environment.apiUrl}/auth/login`, { correo, password }).pipe(
      tap((r) => {
        if (r.usuario.rol !== 'admin') {
          throw new Error('Este panel es solo para administradores');
        }
        localStorage.setItem(TOKEN_KEY, r.token);
        localStorage.setItem(USER_KEY, JSON.stringify(r.usuario));
        this.usuarioSubject.next(r.usuario);
      })
    );
  }

  logout(redirigir = true): void {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    this.usuarioSubject.next(null);
    if (redirigir) this.router.navigate(['/login']);
  }

  get token(): string | null {
    return localStorage.getItem(TOKEN_KEY);
  }

  get usuario(): Usuario | null {
    return this.usuarioSubject.value;
  }

  /** Revisa el campo "exp" del JWT sin necesidad de llamar al servidor. */
  tokenVigente(): boolean {
    const t = this.token;
    if (!t) return false;
    try {
      const payload = JSON.parse(atob(t.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')));
      return typeof payload.exp === 'number' && payload.exp * 1000 > Date.now();
    } catch {
      return false;
    }
  }

  estaAutenticadoComoAdmin(): boolean {
    return this.tokenVigente() && this.usuario?.rol === 'admin';
  }

  private leerUsuario(): Usuario | null {
    try {
      const raw = localStorage.getItem(USER_KEY);
      return raw ? (JSON.parse(raw) as Usuario) : null;
    } catch {
      return null;
    }
  }
}
