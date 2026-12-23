
import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface UsuarioSistema {
  id_usuario: number;
  nombre: string;
  correo: string;
  rol: 'admin' | 'cajero' | 'inventario';
  activo: number;
  fecha_creacion: string;
}

@Injectable({
  providedIn: 'root'
})
export class UsuarioService {

  private http = inject(HttpClient);

  private apiUrl = 'http://localhost:3000/api/usuarios';

  // Obtener token para las peticiones protegidas
  private getHeaders(): HttpHeaders {
    const token = localStorage.getItem('token');

    return new HttpHeaders({
      Authorization: `Bearer ${token}`
    });
  }

  // LISTAR USUARIOS
  getUsuarios(): Observable<UsuarioSistema[]> {
    return this.http.get<UsuarioSistema[]>(
      this.apiUrl,
      { headers: this.getHeaders() }
    );
  }

  // CREAR USUARIO
  crearUsuario(usuario: {
    nombre: string;
    correo: string;
    contrasena: string;
    rol: string;
  }): Observable<any> {

    const body = {
      nombre: usuario.nombre,
      correo: usuario.correo,
'contrase\u00f1a': usuario.contrasena,
      rol: usuario.rol
    };

    return this.http.post(
      this.apiUrl,
      body,
      { headers: this.getHeaders() }
    );
  }

  // EDITAR USUARIO
  actualizarUsuario(
    id: number,
    usuario: {
      nombre: string;
      correo: string;
      rol: string;
    }
  ): Observable<any> {

    return this.http.put(
      `${this.apiUrl}/${id}`,
      usuario,
      { headers: this.getHeaders() }
    );
  }

  // ACTIVAR O DESACTIVAR
  cambiarEstado(id: number, activo: number): Observable<any> {

    return this.http.patch(
      `${this.apiUrl}/${id}/estado`,
      { activo },
      { headers: this.getHeaders() }
    );
  }

  // CAMBIAR CONTRASEÑA
  cambiarContrasena(
    id: number,
    contrasena: string
  ): Observable<any> {

    return this.http.patch(
      `${this.apiUrl}/${id}/password`,
      { 'contrase\u00f1a': contrasena  },
      { headers: this.getHeaders() }
    );
  }
}
