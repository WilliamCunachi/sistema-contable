
import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule, RouterOutlet } from '@angular/router';
import { AuthService, Usuario } from '../../services/auth.service';

@Component({
  selector: 'app-main-layout',
  standalone: true,
  imports: [CommonModule, RouterModule, RouterOutlet],
  templateUrl: './main-layout.component.html'
})
export class MainLayoutComponent {

  usuarioActual: Usuario | null = null;
  menuAbierto = false;

  constructor(
    private authService: AuthService,
    private router: Router
  ) {
    this.usuarioActual = this.authService.getUsuario();
  }

  alternarMenu(): void {
    this.menuAbierto = !this.menuAbierto;
  }

  cerrarMenu(): void {
    this.menuAbierto = false;
  }

  cerrarSesion(): void {
    this.authService.logout();
    this.router.navigate(['/login']);
  }

tieneRol(...roles: string[]): boolean {
  const rol = this.usuarioActual?.rol?.toLowerCase();
  return !!rol && roles.includes(rol);
}

}
