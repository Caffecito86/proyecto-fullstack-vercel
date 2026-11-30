import { CommonModule } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { Curso } from '../../models/models';
import { CursoService } from '../../services/curso.service';
import { mensajeError } from '../../utils/http-error';

@Component({
  selector: 'app-cursos-lista',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <h1>Cursos</h1>
    <div class="alert err" *ngIf="error">{{ error }}</div>
    <div class="alert ok" *ngIf="ok">{{ ok }}</div>

    <div class="toolbar">
      <input placeholder="Buscar por nombre, docente..." [(ngModel)]="q" (keyup.enter)="cargar()" />
      <select [(ngModel)]="categoria" (change)="cargar()">
        <option value="">Todas las categorías</option>
        <option *ngFor="let c of categorias" [value]="c">{{ c }}</option>
      </select>
      <button class="btn sec" (click)="cargar()">Buscar</button>
      <a class="btn" routerLink="/cursos/nuevo" style="margin-left:auto">+ Nuevo curso</a>
    </div>

    <div class="panel">
      <table>
        <thead>
          <tr><th>Nombre</th><th>Categoría</th><th>Docente</th><th>Créd.</th><th>Precio</th><th>Cupos</th><th>Estado</th><th></th></tr>
        </thead>
        <tbody>
          <tr *ngFor="let c of cursos">
            <td>{{ c.nombre }}</td>
            <td>{{ c.categoria }}</td>
            <td>{{ c.docente }}</td>
            <td>{{ c.creditos }}</td>
            <td>S/ {{ c.precio | number: '1.2-2' }}</td>
            <td>{{ c.cupos }}</td>
            <td><span class="badge" [ngClass]="c.activo ? 'b-on' : 'b-off'">{{ c.activo ? 'activo' : 'inactivo' }}</span></td>
            <td class="actions">
              <a class="btn sm" [routerLink]="['/cursos', c.id, 'editar']">Editar</a>
              <button class="btn sm danger" (click)="eliminar(c)">Eliminar</button>
            </td>
          </tr>
          <tr *ngIf="cursos.length === 0"><td colspan="8" class="muted">Sin resultados</td></tr>
        </tbody>
      </table>
    </div>
  `
})
export class CursosListaComponent implements OnInit {
  private svc = inject(CursoService);
  cursos: Curso[] = [];
  categorias: string[] = [];
  q = '';
  categoria = '';
  error = '';
  ok = '';

  ngOnInit(): void {
    this.svc.categorias().subscribe((c) => (this.categorias = c));
    this.cargar();
  }

  cargar(): void {
    this.error = '';
    this.svc.listar(this.q, this.categoria).subscribe({
      next: (c) => (this.cursos = c),
      error: (e) => (this.error = mensajeError(e))
    });
  }

  eliminar(c: Curso): void {
    if (!confirm(`¿Eliminar el curso "${c.nombre}"?`)) return;
    this.svc.eliminar(c.id).subscribe({
      next: () => {
        this.ok = 'Curso eliminado correctamente';
        this.cargar();
      },
      error: (e) => (this.error = mensajeError(e))
    });
  }
}
