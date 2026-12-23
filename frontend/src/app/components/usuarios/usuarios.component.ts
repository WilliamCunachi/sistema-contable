
import { CommonModule } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { HttpErrorResponse } from '@angular/common/http';

import {
  UsuarioService,
  UsuarioSistema
} from '../../services/usuario.service';

@Component({
  selector: 'app-usuarios',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './usuarios.component.html'
})
export class UsuariosComponent implements OnInit {

  private usuarioService = inject(UsuarioService);

  usuarios: UsuarioSistema[] = [];

  cargando = false;
  guardando = false;
  mostrarFormulario = false;
  mensaje = '';
  error = '';

  usuarioEditando: UsuarioSistema | null = null;

  formulario = {
    nombre: '',
    correo: '',
    contrasena: '',
    rol: 'cajero'
  };

  ngOnInit(): void {
    this.cargarUsuarios();
  }

  cargarUsuarios(): void {
    this.cargando = true;
    this.error = '';

    this.usuarioService.getUsuarios().subscribe({
      next: (respuesta) => {
        this.usuarios = respuesta;
        this.cargando = false;
      },
      error: (err: HttpErrorResponse) => {
        this.error = err.error?.message || 'No se pudieron cargar los usuarios.';
        this.cargando = false;
      }
    });
  }

  abrirNuevoUsuario(): void {
    this.usuarioEditando = null;

    this.formulario = {
      nombre: '',
      correo: '',
      contrasena: '',
      rol: 'cajero'
    };

    this.mensaje = '';
    this.error = '';
    this.mostrarFormulario = true;
  }

  editarUsuario(usuario: UsuarioSistema): void {
    this.usuarioEditando = usuario;

    this.formulario = {
      nombre: usuario.nombre,
      correo: usuario.correo,
      contrasena: '',
      rol: usuario.rol
    };

    this.mensaje = '';
    this.error = '';
    this.mostrarFormulario = true;
  }

  cerrarFormulario(): void {
    this.mostrarFormulario = false;
    this.usuarioEditando = null;
  }

  guardarUsuario(): void {
    this.error = '';
    this.mensaje = '';

    if (!this.formulario.nombre.trim() ||
        !this.formulario.correo.trim()) {
      this.error = 'Completa el nombre y el correo.';
      return;
    }

    if (!this.usuarioEditando && this.formulario.contrasena.length < 8) {
      this.error = 'La contraseña debe tener al menos 8 caracteres.';
      return;
    }

    this.guardando = true;

    if (this.usuarioEditando) {
      this.usuarioService.actualizarUsuario(
        this.usuarioEditando.id_usuario,
        {
          nombre: this.formulario.nombre.trim(),
          correo: this.formulario.correo.trim(),
          rol: this.formulario.rol
        }
      ).subscribe({
        next: () => {
          this.mensaje = 'Usuario actualizado correctamente.';
          this.guardando = false;
          this.cerrarFormulario();
          this.cargarUsuarios();
        },
        error: (err: HttpErrorResponse) => {
          this.error = err.error?.message || 'No se pudo actualizar el usuario.';
          this.guardando = false;
        }
      });

    } else {
      this.usuarioService.crearUsuario({
        nombre: this.formulario.nombre.trim(),
        correo: this.formulario.correo.trim(),
        contrasena: this.formulario.contrasena,
        rol: this.formulario.rol
      }).subscribe({
        next: () => {
          this.mensaje = 'Usuario creado correctamente.';
          this.guardando = false;
          this.cerrarFormulario();
          this.cargarUsuarios();
        },
        error: (err: HttpErrorResponse) => {
          this.error = err.error?.message || 'No se pudo crear el usuario.';
          this.guardando = false;
        }
      });
    }
  }

  cambiarEstado(usuario: UsuarioSistema): void {
    const nuevoEstado = Number(usuario.activo) === 1 ? 0 : 1;

    const accion = nuevoEstado === 1 ? 'activar' : 'desactivar';

    if (!confirm(`¿Deseas ${accion} a ${usuario.nombre}?`)) {
      return;
    }

    this.usuarioService.cambiarEstado(
      usuario.id_usuario,
      nuevoEstado
    ).subscribe({
      next: () => {
        this.mensaje = 'Estado del usuario actualizado.';
        this.cargarUsuarios();
      },
      error: (err: HttpErrorResponse) => {
        this.error = err.error?.message || 'No se pudo cambiar el estado.';
      }
    });
  }

  restablecerContrasena(usuario: UsuarioSistema): void {
    const nuevaContrasena = prompt(
      `Ingresa la nueva contraseña para ${usuario.nombre}:`
    );

    if (nuevaContrasena === null) {
      return;
    }

    if (nuevaContrasena.length < 8) {
      this.error = 'La contraseña debe tener al menos 8 caracteres.';
      return;
    }

    this.usuarioService.cambiarContrasena(
      usuario.id_usuario,
      nuevaContrasena
    ).subscribe({
      next: () => {
        this.mensaje = 'Contraseña restablecida correctamente.';
        this.error = '';
      },
      error: (err: HttpErrorResponse) => {
        this.error = err.error?.message || 'No se pudo cambiar la contraseña.';
      }
    });
  }
  estaActivo(usuario: UsuarioSistema): boolean {
  return Number(usuario.activo) === 1;
}
}
