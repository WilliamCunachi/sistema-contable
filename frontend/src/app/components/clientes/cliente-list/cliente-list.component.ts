import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { Cliente } from '../../../models/cliente.model';
import { ClienteService } from '../../../services/cliente.service';
import { ClienteFormComponent } from '../cliente-form/cliente-form.component';

@Component({
  selector: 'app-cliente-list',
  standalone: true,
  imports: [CommonModule, FormsModule, ClienteFormComponent, RouterModule],
  templateUrl: './cliente-list.component.html',
})
export class ClienteListComponent implements OnInit {
  clientes: Cliente[] = [];
  clientesFiltrados: Cliente[] = [];

  mostrarModal = false;
  clienteEditar: Cliente | null = null;
  filtrarNombre: string = '';

  constructor(private clienteService: ClienteService) {}
  ngOnInit(): void {
    this.cargarClientes();
  }
  cargarClientes(): void {
    this.clienteService.getClientes().subscribe({
      next: (data) => {
        this.clientes = data;
        this.clientesFiltrados = data;
      },
      error: (err) => console.error('Error al cargar clientes:', err),
    });
  }
  //
  filtrarClientes(): void {
    const nombre = this.filtrarNombre.toLocaleLowerCase();
    this.clientesFiltrados = this.clientes.filter((c) => {
      const coincideNombre = c.nombre.toLowerCase().includes(nombre);
      return coincideNombre;
    });
  }
  abrirModalCrear(): void {
    this.clienteEditar = null;
    this.mostrarModal = true;
  }

  abrirModalEditar(cliente: Cliente): void {
    this.clienteEditar = { ...cliente };
    this.mostrarModal = true;
  }
  cerrarModal(): void {
    this.mostrarModal = false;
    this.cargarClientes();
  }
  eliminarCliente(id: number): void {
    if (confirm('seguro que desea eliminar este cliente')) {
      this.clienteService.deleteCliente(id).subscribe({
        next: () => {
          alert('Cliente eliminado correctamente');
          this.cargarClientes();
        },
        error: (err) => console.error('Error al eliminar cliente', err),
      });
    }
  }
}
