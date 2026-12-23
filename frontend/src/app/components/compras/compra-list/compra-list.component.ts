import { Component, OnInit } from '@angular/core';
import { CompraService } from '../../../services/compra.service';
import { CommonModule, CurrencyPipe, DatePipe } from '@angular/common';
import { Compra } from '../../../models/compra.model';
import { ProveedorService } from '../../../services/proveedor.service';
import { FormsModule } from '@angular/forms';
import { CompraFormComponent } from '../compra-form/compra-form.component';
import { RouterModule } from '@angular/router';

@Component({
  selector: 'app-compra-list',
  standalone: true,
  imports: [CommonModule, CurrencyPipe, DatePipe, FormsModule, CompraFormComponent, RouterModule],
  templateUrl: './compra-list.component.html',
})
export class CompraListComponent implements OnInit {
  compras: Compra[] = [];
  comprasFiltrados: Compra[] = [];
  proveedores: any[] = [];
  mostrarModal = false;
  filtroProveedor: string = 'Todas';
  compraEditar: any = null;
  modoEdicion = false;
  filtroFechaInicio: string = '';
  filtroFechaFin: string = '';
  totalCompras: number = 0;


  constructor(private compraService: CompraService, private proveedorService: ProveedorService) {}

  ngOnInit(): void {
    this.cargarCompras();
    this.cargarProveedores();
    this.obtenerTotalCompras();
  }
  
 obtenerTotalCompras() {
    this.compraService.getTotalCompras().subscribe({
      next: (res) => {
      this.totalCompras = parseFloat(res.total_compras) || 0;
      },
      error: (err) => console.error('Error cargando total compras', err),
    });
  }
  cargarCompras(): void {
    this.compraService.getCompras().subscribe({
      next: (data) => {
        this.compras = data;
        this.comprasFiltrados = [...this.compras];
      },
      error: (err) => console.error('❌ Error al obtener compras', err),
    });
  }

  cargarProveedores(): void {
    this.proveedorService.getProveedores().subscribe({
      next: (data) => (this.proveedores = data),
      error: (err) => console.error('Error al cargar proveedores', err),
    });
  }
  filtrarCompras(): void {
    const proveedor = this.filtroProveedor;
    const fechaInicio = this.filtroFechaInicio ? new Date(this.filtroFechaInicio) : null;
    const fechaFin = this.filtroFechaFin ? new Date(this.filtroFechaFin) : null;

    this.comprasFiltrados = this.compras.filter((c) => {
      const coincideProveedor = proveedor === 'Todas' || c.proveedor_nombre === proveedor;

      // Validar fecha de compra
      const fechaCompra = c.fecha_compra ? new Date(c.fecha_compra) : null;

      // Si no tiene fecha, no pasa el filtro
      if (!fechaCompra) return false;

      const coincideFecha =
        (!fechaInicio || fechaCompra >= fechaInicio) && (!fechaFin || fechaCompra <= fechaFin);

      return coincideProveedor && coincideFecha;
    });
  }

  abrirModalCrear(): void {
    this.mostrarModal = true;
    this.compraEditar = null;
    this.modoEdicion = false;
  }
  cerrarModal(): void {
    this.mostrarModal = false;
    this.modoEdicion = false;
    this.compraEditar = null;
  }
  eliminarCompra(id: number): void {
    if (confirm('¿Seguro que deseas eliminar este producto?')) {
      this.compraService.deleteCompra(id).subscribe({
        next: () => {
          alert('🗑️ Producto eliminado correctamente');
          this.cargarCompras();
        },
        error: (err) => console.error('Error al eliminar producto:', err),
      });
    }
  }
  abrirModalEditar(id: number): void {
    this.modoEdicion = true;

    this.compraService.getCompraById(id).subscribe({
      next: (data) => {
        this.compraEditar = data; // contiene compra + detalles
        this.mostrarModal = true;
      },
      error: (err) => console.error('Error al cargar compra', err),
    });
  }
  resetFiltros() {
    this.filtroProveedor = 'Todas';
    this.filtroFechaInicio = '';
    this.filtroFechaFin = '';
    this.comprasFiltrados = [...this.compras];
    this.cargarCompras();
  }
}
