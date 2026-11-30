import { CommonModule } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { CursoService } from '../../services/curso.service';
import { mensajeError } from '../../utils/http-error';

@Component({
  selector: 'app-curso-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  template: `
    <h1>{{ id ? 'Editar curso' : 'Nuevo curso' }}</h1>
    <div class="alert err" *ngIf="error">{{ error }}</div>

    <form class="panel" [formGroup]="form" (ngSubmit)="guardar()">
      <div class="form-grid">
        <div class="field">
          <label>Nombre *</label>
          <input formControlName="nombre" />
          <div class="error" *ngIf="invalido('nombre')">Mínimo 3 caracteres</div>
        </div>
        <div class="field">
          <label>Categoría *</label>
          <input formControlName="categoria" />
          <div class="error" *ngIf="invalido('categoria')">La categoría es obligatoria</div>
        </div>
        <div class="field">
          <label>Docente</label>
          <input formControlName="docente" />
        </div>
        <div class="field">
          <label>Créditos *</label>
          <input type="number" formControlName="creditos" />
          <div class="error" *ngIf="invalido('creditos')">Entero mayor o igual a 1</div>
        </div>
        <div class="field">
          <label>Precio (S/) *</label>
          <input type="number" step="0.01" formControlName="precio" />
          <div class="error" *ngIf="invalido('precio')">Debe ser mayor o igual a 0</div>
        </div>
        <div class="field">
          <label>Cupos *</label>
          <input type="number" formControlName="cupos" />
          <div class="error" *ngIf="invalido('cupos')">Entero mayor o igual a 0</div>
        </div>
      </div>
      <div class="field" style="margin-top:.8rem">
        <label>Descripción</label>
        <textarea rows="3" formControlName="descripcion"></textarea>
      </div>
      <div class="field check"><input id="activo" type="checkbox" formControlName="activo" /><label for="activo" style="margin:0">Curso activo (visible para clientes)</label></div>

      <div class="actions" style="margin-top:1rem">
        <button class="btn" [disabled]="form.invalid || guardando">{{ guardando ? 'Guardando...' : 'Guardar' }}</button>
        <a class="btn sec" routerLink="/cursos">Cancelar</a>
      </div>
    </form>
  `
})
export class CursoFormComponent implements OnInit {
  private fb = inject(FormBuilder);
  private svc = inject(CursoService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);

  id: string | null = this.route.snapshot.paramMap.get('id');
  guardando = false;
  error = '';

  form = this.fb.nonNullable.group({
    nombre: ['', [Validators.required, Validators.minLength(3)]],
    categoria: ['General', [Validators.required, Validators.minLength(2)]],
    docente: [''],
    descripcion: ['', Validators.maxLength(500)],
    creditos: [3, [Validators.required, Validators.min(1), Validators.pattern(/^\d+$/)]],
    precio: [0, [Validators.required, Validators.min(0)]],
    cupos: [20, [Validators.required, Validators.min(0), Validators.pattern(/^\d+$/)]],
    activo: [true]
  });

  ngOnInit(): void {
    if (this.id) {
      this.svc.obtener(this.id).subscribe({
        next: (c) => this.form.patchValue(c),
        error: (e) => (this.error = mensajeError(e))
      });
    }
  }

  invalido(campo: 'nombre' | 'categoria' | 'creditos' | 'precio' | 'cupos'): boolean {
    const c = this.form.controls[campo];
    return c.invalid && (c.touched || c.dirty);
  }

  guardar(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.guardando = true;
    const datos = this.form.getRawValue();
    const peticion = this.id ? this.svc.actualizar(this.id, datos) : this.svc.crear(datos);
    peticion.subscribe({
      next: () => this.router.navigate(['/cursos']),
      error: (e) => {
        this.guardando = false;
        this.error = mensajeError(e);
      }
    });
  }
}
