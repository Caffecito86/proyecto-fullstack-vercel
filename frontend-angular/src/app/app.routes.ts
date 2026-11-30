import { Routes } from '@angular/router';
import { adminGuard, loginGuard } from './guards/auth.guard';

export const routes: Routes = [
  {
    path: 'login',
    canActivate: [loginGuard],
    loadComponent: () => import('./components/login/login.component').then((m) => m.LoginComponent)
  },
  {
    path: '',
    canActivate: [adminGuard],
    loadComponent: () => import('./components/layout/layout.component').then((m) => m.LayoutComponent),
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'dashboard' },
      { path: 'dashboard', loadComponent: () => import('./components/dashboard/dashboard.component').then((m) => m.DashboardComponent) },
      { path: 'cursos', loadComponent: () => import('./components/cursos-lista/cursos-lista.component').then((m) => m.CursosListaComponent) },
      { path: 'cursos/nuevo', loadComponent: () => import('./components/curso-form/curso-form.component').then((m) => m.CursoFormComponent) },
      { path: 'cursos/:id/editar', loadComponent: () => import('./components/curso-form/curso-form.component').then((m) => m.CursoFormComponent) },
      { path: 'matriculas', loadComponent: () => import('./components/matriculas/matriculas.component').then((m) => m.MatriculasComponent) },
      { path: 'usuarios', loadComponent: () => import('./components/usuarios/usuarios.component').then((m) => m.UsuariosComponent) }
    ]
  },
  { path: '**', redirectTo: '' }
];
