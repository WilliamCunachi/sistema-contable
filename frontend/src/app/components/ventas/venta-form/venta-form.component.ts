import { CommonModule, CurrencyPipe } from '@angular/common';
import { Component, EventEmitter, Input, OnChanges, Output } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { VentaService } from '../../../services/venta.service';
import { ClienteService } from '../../../services/cliente.service';
import { ProductoService } from '../../../services/producto.service';

@Component({
  selector: 'app-venta-form',
  standalone: true,
  imports: [CommonModule, FormsModule, CurrencyPipe],
  templateUrl: './venta-form.component.html',
})
export class VentaFormComponent implements OnChanges {
  @Input() modoEdicion = false;
  @Input() ventaEditar: any = null;
  @Output() cerrar = new EventEmitter<void>();
  @Output() actualizado = new EventEmitter<void>();
  @Output() ventaGuardada = new EventEmitter<void>();

  cliente: any[] = [];
  producto: any[] = [];
  venta = {
    id_cliente: '',
    total: 0,
    detalles: [] as { id_producto: number; cantidad: number; precio_unitario: number }[],
  };

  nuevoDetalle = { id_producto: 0, cantidad: 1, precio_unitario: 0 };

  constructor(
    private ventaService: VentaService,
    private clienteService: ClienteService,
    private productoService: ProductoService,
  ) {}
  ngOnInit(): void {
    this.cargarClientes();
    this.cargarProductos();
  }
  cargarClientes() {
    this.clienteService.getClientes().subscribe({
      next: (res) => (this.cliente = res),
      error: (err) => console.error('Error cargando clientes', err),
    });
  }

  cargarProductos() {
    this.productoService.getProductos().subscribe({
      next: (res) => {
        this.producto = res;

        // Si estamos editando, refrescar los nombres
        if (this.modoEdicion && this.ventaEditar) {
          this.venta.detalles = [...this.venta.detalles];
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
    this.nuevoDetalle.id_producto = Number(this.nuevoDetalle.id_producto);

    const prod = this.producto.find((p) => p.id_producto === this.nuevoDetalle.id_producto);

    if (prod) {
      this.nuevoDetalle.precio_unitario = prod.precio_venta;
    }

    this.venta.detalles.push({ ...this.nuevoDetalle });
    this.actualizarTotal();

    this.nuevoDetalle = { id_producto: 0, cantidad: 1, precio_unitario: 0 };
  }

  eliminarDetalle(index: number) {
    this.venta.detalles.splice(index, 1);
    this.actualizarTotal();
  }

  actualizarTotal() {
    this.venta.total = this.venta.detalles.reduce(
      (acc, d) => acc + d.cantidad * d.precio_unitario,
      0,
    );
  }

  guardarVenta() {
    if (!this.venta.id_cliente || this.venta.detalles.length === 0) {
      alert('⚠️ Debes seleccionar un cliente y agregar al menos un producto');
      return;
    }

    this.ventaService.registrarVentaCompleta(this.venta).subscribe({
      next: (res) => {
        alert(res.message);
        this.venta = { id_cliente: '', total: 0, detalles: [] };
        this.actualizado.emit();
        this.cerrar.emit();
        this.ventaGuardada.emit();
      },
      error: (err) => {
        console.error(err);
        alert('❌ Error al registrar la venta');
      },
    });
  }
  ngOnChanges() {
    // Si es edición → cargar datos
    if (this.modoEdicion && this.ventaEditar) {
      this.venta = {
        id_cliente: this.ventaEditar.venta.id_cliente,
        detalles: JSON.parse(JSON.stringify(this.ventaEditar.detalles)), // copia limpia
        total: this.ventaEditar.venta.total,
      };
    } else {
      // Si NO es edición → resetear formulario
      this.venta = {
        id_cliente: '',
        total: 0,
        detalles: [],
      };

      this.nuevoDetalle = { id_producto: 0, cantidad: 1, precio_unitario: 0 };
    }
  }
  actualizarVenta() {
    this.ventaService.updateVenta(this.ventaEditar.venta.id_venta, this.venta).subscribe({
      next: () => {
        alert('Venta actualizada correctamente');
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
      this.nuevoDetalle.precio_unitario = prod.precio_venta;
    }

    this.actualizarTotal();
  }
}
