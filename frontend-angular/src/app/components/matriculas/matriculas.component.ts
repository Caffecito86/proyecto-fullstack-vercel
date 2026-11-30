import { CommonModule } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { EstadoMatricula, Matricula } from '../../models/models';
import { MatriculaService } from '../../services/matricula.service';
import { mensajeError } from '../../utils/http-error';

const SIGUIENTES: Record<EstadoMatricula, EstadoMatricula[]> = {
  pendiente: ['confirmada', 'cancelada'],
  confirmada: ['completada', 'cancelada'],
  completada: [],
  cancelada: []
};

@Component({
  selector: 'app-matriculas',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <h1>Matrículas</h1>
    <div class="alert err" *ngIf="error">{{ error }}</div>
    <div class="alert ok" *ngIf="ok">{{ ok }}</div>

    <div class="toolbar">
      <select [(ngModel)]="filtro" (change)="cargar()">
        <option value="">Todos los estados</option>
        <option *ngFor="let e of estados" [value]="e">{{ e }}</option>
      </select>
    </div>

    <div class="panel">
      <table>
        <thead><tr><th>Fecha</th><th>Cliente</th><th>Total</th><th>Estado</th><th>Acciones</th></tr></thead>
        <tbody>
          <ng-container *ngFor="let m of matriculas">
            <tr>
              <td>{{ m.createdAt | date: 'dd/MM/yyyy HH:mm' }}</td>
              <td>{{ m.usuario.nombre }}<br /><span class="muted">{{ m.usuario.correo }}</span></td>
              <td>S/ {{ m.total | number: '1.2-2' }}</td>
              <td><span class="badge b-{{ m.estado }}">{{ m.estado }}</span></td>
              <td class="actions">
                <button class="btn sm sec" (click)="abierta = abierta === m.id ? null : m.id">Detalle</button>
                <button *ngFor="let s of siguientes(m.estado)" class="btn sm" [class.danger]="s === 'cancelada'" (click)="cambiar(m, s)">
                  {{ s }}
                </button>
              </td>
            </tr>
            <tr *ngIf="abierta === m.id">
              <td colspan="5" style="background:#f9fafb">
                <strong>Cursos:</strong>
                <ul style="margin:.4rem 0">
                  <li *ngFor="let i of m.items">{{ i.nombre }} — S/ {{ i.precio | number: '1.2-2' }}</li>
                </ul>
              </td>
            </tr>
          </ng-container>
          <tr *ngIf="matriculas.length === 0"><td colspan="5" class="muted">Sin matrículas</td></tr>
        </tbody>
      </table>
    </div>
  `
})
export class MatriculasComponent implements OnInit {
  private svc = inject(MatriculaService);
  matriculas: Matricula[] = [];
  estados: EstadoMatricula[] = ['pendiente', 'confirmada', 'completada', 'cancelada'];
  filtro = '';
  abierta: string | null = null;
  error = '';
  ok = '';

  ngOnInit(): void {
    this.cargar();
  }

  siguientes(e: EstadoMatricula): EstadoMatricula[] {
    return SIGUIENTES[e];
  }

  cargar(): void {
    this.svc.listar(this.filtro).subscribe({
      next: (m) => (this.matriculas = m),
      error: (e) => (this.error = mensajeError(e))
    });
  }

  cambiar(m: Matricula, estado: EstadoMatricula): void {
    this.error = '';
    this.ok = '';
    this.svc.cambiarEstado(m.id, estado).subscribe({
      next: () => {
        this.ok = `Matrícula actualizada a "${estado}"`;
        this.cargar();
      },
      error: (e) => (this.error = mensajeError(e))
    });
  }
}
