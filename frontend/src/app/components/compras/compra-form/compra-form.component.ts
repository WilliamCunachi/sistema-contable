import { Component, EventEmitter, Input, OnChanges, OnInit, Output } from '@angular/core';
import { CompraService } from '../../../services/compra.service';
import { CommonModule, CurrencyPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ProveedorService } from '../../../services/proveedor.service';
import { ProductoService } from '../../../services/producto.service';

@Component({
  selector: 'app-compra-form',
  standalone: true,
  imports: [CommonModule, FormsModule, CurrencyPipe],
  templateUrl: './compra-form.component.html',
})
export class CompraFormComponent implements OnChanges {
  @Input() modoEdicion = false;
  @Input() compraEditar: any = null;
  @Output() cerrar = new EventEmitter<void>();
  @Output() actualizado = new EventEmitter<void>();
  @Output() compraGuardada = new EventEmitter<void>();

  proveedor: any[] = [];
  producto: any[] = [];
  compra = {
    id_proveedor: "",
    total: 0,
    detalles: [] as { id_producto: number; cantidad: number; precio_unitario: number }[],
  };

  nuevoDetalle = { id_producto: 0, cantidad: 1, precio_unitario: 0 };

  constructor(
    private compraService: CompraService,
    private proveedorService: ProveedorService,
    private productoService: ProductoService
  ) {}
  ngOnInit(): void {
    this.cargarProveedores();
    this.cargarProductos();
  }
  cargarProveedores() {
    this.proveedorService.getProveedores().subscribe({
      next: (res) => (this.proveedor = res),
      error: (err) => console.error('Error cargando proveedores', err),
    });
  }

  cargarProductos() {
    this.productoService.getProductos().subscribe({
      next: (res) => {
        this.producto = res;

        // Si estamos editando, refrescar los nombres
        if (this.modoEdicion && this.compraEditar) {
          this.compra.detalles = [...this.compra.detalles];
        }
      },
      error: (err) => console.error('Error cargando productos', err),
    });
  }

  getNombreProducto(id_producto: number): string {
    const prod = this.producto.find((p) => p.id_producto === id_producto);
    return prod ? prod.nombre : '---';
  }
  agregarDetalle() {
    this.nuevoDetalle.id_producto = Number(this.nuevoDetalle.id_producto); // 👈 FIX
    this.compra.detalles.push({ ...this.nuevoDetalle });
    this.actualizarTotal();

    this.nuevoDetalle = { id_producto: 0, cantidad: 1, precio_unitario: 0 };
  }

  eliminarDetalle(index: number) {
    this.compra.detalles.splice(index, 1);
    this.actualizarTotal();
  }

  actualizarTotal() {
    this.compra.total = this.compra.detalles.reduce(
      (acc, d) => acc + d.cantidad * d.precio_unitario,
      0
    );
  }

  guardarCompra() {
    if (!this.compra.id_proveedor || this.compra.detalles.length === 0) {
      alert('⚠️ Debes seleccionar un proveedor y agregar al menos un producto');
      return;
    }

    this.compraService.registrarCompraCompleta(this.compra).subscribe({
      next: (res) => {
        alert(res.message);
        this.compra = { id_proveedor: "", total: 0, detalles: [] };
        this.actualizado.emit();
        this.cerrar.emit();
        this.compraGuardada.emit();
      },
      error: (err) => {
        console.error(err);
        alert('❌ Error al registrar la compra');
      },
    });
  }
  ngOnChanges() {
    // Si es edición → cargar datos
    if (this.modoEdicion && this.compraEditar) {
      this.compra = {
        id_proveedor: this.compraEditar.compra.id_proveedor,
        detalles: JSON.parse(JSON.stringify(this.compraEditar.detalles)), // copia limpia
        total: this.compraEditar.compra.total,
      };
    } else {
      // Si NO es edición → resetear formulario
      this.compra = {
        id_proveedor: "",
        total: 0,
        detalles: [],
      };

      this.nuevoDetalle = { id_producto: 0, cantidad: 1, precio_unitario: 0 };
    }
  }
  actualizarCompra() {
    this.compraService.updateCompra(this.compraEditar.compra.id_compra, this.compra).subscribe({
      next: () => {
        alert('Compra actualizada correctamente');
        this.actualizado.emit();
        this.cerrar.emit();
      },
      error: (err) => console.error(err),
    });
  }
   onProductoSeleccionado() {
    const prod = this.producto.find((p) => p.id_producto == this.nuevoDetalle.id_producto);

    if (prod) {
      // Cargar el precio de venta automáticamente
      this.nuevoDetalle.precio_unitario = prod.precio_compra;
    }

    this.actualizarTotal();
  }
}
