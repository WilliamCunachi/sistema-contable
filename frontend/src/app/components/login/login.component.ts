
import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './login.component.html'
})
export class LoginComponent {

  private authService = inject(AuthService);
  private router = inject(Router);

  correo = '';
  password = '';

  mostrarPassword = false;
  cargando = false;
  error = '';

  iniciarSesion(): void {

    this.error = '';

    if (!this.correo.trim() || !this.password) {
      this.error = 'Ingresa tu correo y contraseña.';
      return;
    }

    this.cargando = true;

    this.authService.login(
      this.correo.trim(),
      this.password
    ).subscribe({
      next: (response) => {
        console.log('Inicio de sesión exitoso:', response);
        this.cargando = false;
        this.router.navigate(['/dashboard']);
      },

      error: (err) => {
        console.error('Error de inicio de sesión:', err);
        this.cargando = false;

        this.error =
          err.error?.message ||
          'No se pudo conectar con el servidor.';
      }
    });
  }
}
