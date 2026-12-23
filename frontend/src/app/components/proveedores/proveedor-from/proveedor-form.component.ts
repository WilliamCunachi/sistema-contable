import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, OnChanges, Output, SimpleChanges } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Proveedor } from '../../../models/proveedor.model';
import { ProveedorService } from '../../../services/proveedor.service';

@Component({
  selector: 'app-proveedor-form',
  standalone: true,
  imports: [FormsModule, CommonModule],
  templateUrl: './proveedor-form.component.html',
})
export class ProveedorFormComponent implements OnChanges {
  @Input() proveedorEditar: Proveedor | null = null;
  @Output() cerrar = new EventEmitter<void>();
  @Output() refrescar = new EventEmitter<void>();
  proveedor: Proveedor = {
    nombre: '',
    telefono: '',
    correo: '',
    direccion: '',
  };
  constructor(private proveedorService: ProveedorService) {}

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['proveedorEditar'] && this.proveedorEditar) {
      this.proveedor = { ...this.proveedorEditar }; //Cargar datos en el form
    }
  }
  guardarProveedor(): void {
    if ((this.proveedor as any).id_proveedor) {
      this.proveedorService
        .updateProveedor((this.proveedor as any).id_proveedor, this.proveedor)
        .subscribe({
          next: () => {
            alert('Proveedoe actualizado correctamente');
            this.refrescar.emit();
            this.cerrar.emit();
          },
          error: (err) => console.error('Error al actualizar producto ', err),
        });
    } else {
      this.proveedorService.createProveedor(this.proveedor).subscribe({
        next: () => {
          alert('Proveedor creado correctamete');
          this.refrescar.emit();
          this.cerrar.emit();
        },
        error: (err) => console.error('error al crear Proveedor:', err),
      });
    }
  }
}
