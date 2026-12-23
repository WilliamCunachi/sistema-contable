import { CommonModule } from "@angular/common";
import { Component, EventEmitter, Input, OnChanges, Output, SimpleChange, SimpleChanges } from "@angular/core";
import { FormsModule } from "@angular/forms";
import { Cliente } from "../../../models/cliente.model";
import { ClienteService } from "../../../services/cliente.service";

@Component({
  selector: 'app-cliente-form',
  standalone: true,
  imports: [FormsModule, CommonModule],
  templateUrl: './cliente-form.component.html',
})
export class ClienteFormComponent implements OnChanges {
  @Input() clienteEditar: Cliente | null = null;
  @Output() cerrar = new EventEmitter<void>();
  @Output() refrescar = new EventEmitter<void>();
  cliente: Cliente = {
    nombre: '',
    telefono: '',
    correo: '',
    direccion: '',
  };
  constructor(private clienteService: ClienteService) {}

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['clienteEditar'] && this.clienteEditar) {
      this.cliente = { ...this.clienteEditar }; //Cargar datos en el form
    }
  }

  guardarCliente(): void {
    if ((this.cliente as any).id_cliente) {
      this.clienteService
        .updateCliente((this.cliente as any).id_cliente, this.cliente)
        .subscribe({
          next: () => {
            alert('Cliente actualizado correctamente');
            this.refrescar.emit();
            this.cerrar.emit();
          },
          error: (err) => console.error('Error al actualizar cliente ', err),
        });
    } else {
      this.clienteService.createCliente(this.cliente).subscribe({
        next: () => {
          alert('Cliente creado correctamete');
          this.refrescar.emit();
          this.cerrar.emit();
        },
        error: (err) => console.error('error al crear Cliente:', err),
      });
    }
  }
}
