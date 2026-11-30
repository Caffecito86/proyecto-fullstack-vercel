import { Component, inject } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-layout',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  template: `
    <div class="shell">
      <aside class="sidebar">
        <h2>📚 Gestión de Cursos</h2>
        <a routerLink="/dashboard" routerLinkActive="active">Dashboard</a>
        <a routerLink="/cursos" routerLinkActive="active">Cursos</a>
        <a routerLink="/matriculas" routerLinkActive="active">Matrículas</a>
        <a routerLink="/usuarios" routerLinkActive="active">Usuarios</a>
        <div class="user">
          {{ auth.usuario?.nombre }}<br />
          <button class="btn sec sm" style="margin-top:.5rem" (click)="auth.logout()">Cerrar sesión</button>
        </div>
      </aside>
      <main class="content"><router-outlet></router-outlet></main>
    </div>
  `
})
export class LayoutComponent {
  auth = inject(AuthService);
}
