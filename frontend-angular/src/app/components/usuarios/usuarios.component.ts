import { CommonModule } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Usuario } from '../../models/models';
import { AuthService } from '../../services/auth.service';
import { UsuarioService } from '../../services/usuario.service';
import { mensajeError } from '../../utils/http-error';

@Component({
  selector: 'app-usuarios',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <h1>Usuarios</h1>
    <div class="alert err" *ngIf="error">{{ error }}</div>
    <div class="alert ok" *ngIf="ok">{{ ok }}</div>

    <form class="panel" [formGroup]="form" (ngSubmit)="crear()">
      <h3 style="margin-top:0">Nuevo usuario</h3>
      <div class="form-grid">
        <div class="field"><label>Nombre</label><input formControlName="nombre" />
          <div class="error" *ngIf="form.controls.nombre.touched && form.controls.nombre.invalid">Mínimo 2 caracteres</div></div>
        <div class="field"><label>Correo</label><input type="email" formControlName="correo" />
          <div class="error" *ngIf="form.controls.correo.touched && form.controls.correo.invalid">Correo no válido</div></div>
        <div class="field"><label>Contraseña</label><input type="password" formControlName="password" />
          <div class="error" *ngIf="form.controls.password.touched && form.controls.password.invalid">Mínimo 8 caracteres, con letras y números</div></div>
        <div class="field"><label>Rol</label>
          <select formControlName="rol"><option value="cliente">cliente</option><option value="admin">admin</option></select></div>
      </div>
      <button class="btn" style="margin-top:.8rem" [disabled]="form.invalid">Crear usuario</button>
    </form>

    <div class="panel">
      <table>
        <thead><tr><th>Nombre</th><th>Correo</th><th>Rol</th><th>Estado</th><th></th></tr></thead>
        <tbody>
          <tr *ngFor="let u of usuarios">
            <td>{{ u.nombre }}</td>
            <td>{{ u.correo }}</td>
            <td><span class="badge b-{{ u.rol }}">{{ u.rol }}</span></td>
            <td><span class="badge" [ngClass]="u.activo ? 'b-on' : 'b-off'">{{ u.activo ? 'activo' : 'inactivo' }}</span></td>
            <td class="actions">
              <ng-container *ngIf="u.id !== miId">
                <button class="btn sm sec" (click)="alternarActivo(u)">{{ u.activo ? 'Desactivar' : 'Activar' }}</button>
                <button class="btn sm sec" (click)="alternarRol(u)">Hacer {{ u.rol === 'admin' ? 'cliente' : 'admin' }}</button>
                <button class="btn sm danger" (click)="eliminar(u)">Eliminar</button>
              </ng-container>
              <span *ngIf="u.id === miId" class="muted">(tú)</span>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  `
})
export class UsuariosComponent implements OnInit {
  private svc = inject(UsuarioService);
  private fb = inject(FormBuilder);
  miId = inject(AuthService).usuario?.id;

  usuarios: Usuario[] = [];
  error = '';
  ok = '';

  form = this.fb.nonNullable.group({
    nombre: ['', [Validators.required, Validators.minLength(2)]],
    correo: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(8), Validators.pattern(/^(?=.*[A-Za-z])(?=.*\d).+$/)]],
    rol: ['cliente' as 'admin' | 'cliente']
  });

  ngOnInit(): void {
    this.cargar();
  }

  cargar(): void {
    this.svc.listar().subscribe({
      next: (u) => (this.usuarios = u),
      error: (e) => (this.error = mensajeError(e))
    });
  }

  private resultado(msg: string) {
    return {
      next: () => {
        this.error = '';
        this.ok = msg;
        this.cargar();
      },
      error: (e: unknown) => {
        this.ok = '';
        this.error = mensajeError(e);
      }
    };
  }

  crear(): void {
    if (this.form.invalid) return;
    this.svc.crear(this.form.getRawValue()).subscribe({
      next: () => {
        this.error = '';
        this.ok = 'Usuario creado';
        this.form.reset({ nombre: '', correo: '', password: '', rol: 'cliente' });
        this.cargar();
      },
      error: (e) => {
        this.ok = '';
        this.error = mensajeError(e);
      }
    });
  }

  alternarActivo(u: Usuario): void {
    this.svc.actualizar(u.id, { activo: !u.activo }).subscribe(this.resultado('Usuario actualizado'));
  }

  alternarRol(u: Usuario): void {
    this.svc.actualizar(u.id, { rol: u.rol === 'admin' ? 'cliente' : 'admin' }).subscribe(this.resultado('Rol actualizado'));
  }

  eliminar(u: Usuario): void {
    if (!confirm(`¿Eliminar a ${u.nombre}?`)) return;
    this.svc.eliminar(u.id).subscribe(this.resultado('Usuario eliminado'));
  }
}
