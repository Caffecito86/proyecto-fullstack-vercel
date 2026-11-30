import { CommonModule } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { DashboardStats } from '../../models/models';
import { DashboardService } from '../../services/dashboard.service';
import { mensajeError } from '../../utils/http-error';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule],
  template: `
    <h1>Dashboard</h1>
    <div class="alert err" *ngIf="error">{{ error }}</div>
    <p *ngIf="!stats && !error">Cargando...</p>

    <ng-container *ngIf="stats">
      <div class="cards">
        <div class="card"><div class="num">{{ stats.usuarios }}</div><div class="lbl">Usuarios</div></div>
        <div class="card"><div class="num">{{ stats.cursos }}</div><div class="lbl">Cursos</div></div>
        <div class="card"><div class="num">{{ stats.matriculas }}</div><div class="lbl">Matrículas</div></div>
        <div class="card"><div class="num">S/ {{ stats.ingresos | number: '1.2-2' }}</div><div class="lbl">Ingresos (sin canceladas)</div></div>
      </div>

      <div class="panel">
        <h3>Matrículas por estado</h3>
        <span *ngFor="let e of estados" class="badge b-{{ e }}" style="margin-right:.6rem">
          {{ e }}: {{ stats.matriculasPorEstado[e] || 0 }}
        </span>
      </div>

      <div class="panel">
        <h3>Últimas matrículas</h3>
        <table>
          <thead><tr><th>Fecha</th><th>Cliente</th><th>Cursos</th><th>Total</th><th>Estado</th></tr></thead>
          <tbody>
            <tr *ngFor="let m of stats.recientes">
              <td>{{ m.createdAt | date: 'dd/MM/yyyy HH:mm' }}</td>
              <td>{{ m.usuario.nombre }}</td>
              <td>{{ m.items.length }}</td>
              <td>S/ {{ m.total | number: '1.2-2' }}</td>
              <td><span class="badge b-{{ m.estado }}">{{ m.estado }}</span></td>
            </tr>
            <tr *ngIf="stats.recientes.length === 0"><td colspan="5" class="muted">Aún no hay matrículas</td></tr>
          </tbody>
        </table>
      </div>
    </ng-container>
  `
})
export class DashboardComponent implements OnInit {
  private svc = inject(DashboardService);
  stats?: DashboardStats;
  error = '';
  estados = ['pendiente', 'confirmada', 'completada', 'cancelada'] as const;

  ngOnInit(): void {
    this.svc.estadisticas().subscribe({
      next: (s) => (this.stats = s),
      error: (e) => (this.error = mensajeError(e))
    });
  }
}
