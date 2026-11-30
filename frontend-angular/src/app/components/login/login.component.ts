import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { mensajeError } from '../../utils/http-error';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <div class="login-wrap">
      <form class="login-box" [formGroup]="form" (ngSubmit)="enviar()">
        <h1>Panel Administrativo</h1>
        <p class="muted" style="text-align:center">Ingresa con tu cuenta de administrador</p>
        <div class="alert err" *ngIf="error">{{ error }}</div>

        <div class="field">
          <label for="correo">Correo</label>
          <input id="correo" type="email" formControlName="correo" autocomplete="username" />
          <div class="error" *ngIf="form.controls.correo.touched && form.controls.correo.invalid">Ingresa un correo válido</div>
        </div>
        <div class="field">
          <label for="password">Contraseña</label>
          <input id="password" type="password" formControlName="password" autocomplete="current-password" />
          <div class="error" *ngIf="form.controls.password.touched && form.controls.password.invalid">La contraseña es obligatoria</div>
        </div>
        <button class="btn" style="width:100%;margin-top:.8rem" [disabled]="form.invalid || cargando">
          {{ cargando ? 'Ingresando...' : 'Iniciar sesión' }}
        </button>
      </form>
    </div>
  `
})
export class LoginComponent {
  private fb = inject(FormBuilder);
  private auth = inject(AuthService);
  private router = inject(Router);

  cargando = false;
  error = '';

  form = this.fb.nonNullable.group({
    correo: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required]]
  });

  enviar(): void {
    if (this.form.invalid) return;
    this.cargando = true;
    this.error = '';
    const { correo, password } = this.form.getRawValue();
    this.auth.login(correo, password).subscribe({
      next: () => this.router.navigate(['/dashboard']),
      error: (e) => {
        this.cargando = false;
        this.error = mensajeError(e);
      }
    });
  }
}
