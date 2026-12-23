import { CommonModule, CurrencyPipe, DatePipe } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { Venta } from '../../models/venta.model';
import { VentaService } from '../../services/venta.service';
import { ClienteService } from '../../services/cliente.service';
import { VentaFormComponent } from './venta-form/venta-form.component';
import { Chart, registerables } from 'chart.js';
Chart.register(...registerables);

@Component({
  selector: 'app-venta-list',
  standalone: true,
  imports: [CommonModule, VentaFormComponent, CurrencyPipe, DatePipe, FormsModule, RouterModule],
  templateUrl: './venta-list.component.html',
})
export class VentaListComponent implements OnInit {
  ventas: Venta[] = [];
  ventasFiltrados: Venta[] = [];
  clientes: any[] = [];
  mostrarModal = false;
  filtroCliente: string = 'Todas';
  ventaEditar: any = null;
  modoEdicion = false;
  filtroFechaInicio: string = '';
  filtroFechaFin: string = '';
  totalVentas: number = 0;
  salesChart: any;

  constructor(private ventaService: VentaService, private clienteService: ClienteService) {}

  ngOnInit(): void {
    this.cargarVentas();
    this.cargarClientes();
    this.obtenerTotalVentas();
  }

  obtenerTotalVentas() {
    this.ventaService.getTotalVentas().subscribe({
      next: (res) => {
        this.totalVentas = res.total || 0;
      },
      error: (err) => console.error('Error cargando total ventas', err),
    });
  }
  cargarVentas(): void {
    this.ventaService.getVentas().subscribe({
      next: (data) => {
        this.ventas = data;
        this.ventasFiltrados = [...this.ventas];
        setTimeout(() => this.crearGraficoVentas(), 100);
      },
      error: (err) => console.error('❌ Error al obtener ventas', err),
    });
  }

  cargarClientes(): void {
    this.clienteService.getClientes().subscribe({
      next: (data) => (this.clientes = data),
      error: (err) => console.error('Error al cargar Clientes', err),
    });
  }
  filtrarVentas(): void {
    const cliente = this.filtroCliente;
    const fechaInicio = this.filtroFechaInicio ? new Date(this.filtroFechaInicio) : null;
    const fechaFin = this.filtroFechaFin ? new Date(this.filtroFechaFin) : null;

    this.ventasFiltrados = this.ventas.filter((v) => {
      const coincideCliente = cliente === 'Todas' || v.cliente_nombre === cliente;

      // Validar fecha de compra
      const fechaVenta = v.fecha_venta ? new Date(v.fecha_venta) : null;

      // Si no tiene fecha, no pasa el filtro
      if (!fechaVenta) return false;

      const coincideFecha =
        (!fechaInicio || fechaVenta >= fechaInicio) && (!fechaFin || fechaVenta <= fechaFin);

      return coincideCliente && coincideFecha;
    });
  }

  abrirModalCrear(): void {
    this.mostrarModal = true;
    this.ventaEditar = null;
    this.modoEdicion = false;
  }
  cerrarModal(): void {
    this.mostrarModal = false;
    this.modoEdicion = false;
    this.ventaEditar = null;
  }
  eliminarVenta(id: number): void {
    if (confirm('¿Seguro que deseas eliminar este producto?')) {
      this.ventaService.deleteVenta(id).subscribe({
        next: () => {
          alert('🗑️ Producto eliminado correctamente');
          this.cargarVentas();
        },
        error: (err) => console.error('Error al eliminar producto:', err),
      });
    }
  }
  abrirModalEditar(id: number): void {
    this.modoEdicion = true;

    this.ventaService.getVentaById(id).subscribe({
      next: (data) => {
        this.ventaEditar = data; // contiene compra + detalles
        this.mostrarModal = true;
      },
      error: (err) => console.error('Error al cargar compra', err),
    });
  }
  resetFiltros() {
    this.filtroCliente = 'Todas';
    this.filtroFechaInicio = '';
    this.filtroFechaFin = '';
    this.ventasFiltrados = [...this.ventas];
    this.cargarVentas();
  }
  crearGraficoVentas() {
    if (this.salesChart) {
      this.salesChart.destroy();
    }

    // 1️⃣ Agrupar ventas por fecha y sumar totales
    const ventasPorDia: { [fecha: string]: number } = {};

    this.ventas.forEach((v) => {
      const fecha = v.fecha_venta?.substring(0, 10); // yyyy-mm-dd

      if (!fecha) return;

      if (!ventasPorDia[fecha]) {
        ventasPorDia[fecha] = 0;
      }

      ventasPorDia[fecha] += Number(v.total ?? 0);
    });

    // 2️⃣ Convertir objeto a arreglos para el gráfico
    const labels = Object.keys(ventasPorDia).sort(); // fechas ordenadas
    const datos = labels.map((fecha) => ventasPorDia[fecha]);

    // 3️⃣ Crear gráfica
    this.salesChart = new Chart('salesChart', {
      type: 'bar',
      data: {
        labels: labels,
        datasets: [
          {
            label: 'Total Vendido por Día ($)',
            data: datos,
            borderWidth: 2,
            backgroundColor: 'rgba(15, 165, 60, 0.5)',
            borderColor: 'rgba(46, 126, 107, 1)',
          },
        ],
      },
      options: {
        responsive: true,
        scales: {
          y: {
            beginAtZero: true,
          },
        },
      },
    });
  }
  imprimirFactura(venta: any) {
    if (!venta || !venta.id_venta) {
      console.error('❌ Venta inválida:', venta);
      return;
    }
    this.ventaService.getVentaById(venta.id_venta).subscribe((data: any) => {
      const { venta, detalles } = data;

      const contenido = `
      <h2 style="text-align:center;">FACTURA</h2>

      <p><strong>N° Venta:</strong> ${venta.id_venta}</p>
      <p><strong>Fecha:</strong> ${venta.fecha_venta}</p>
      <p><strong>Cliente:</strong> ${venta.cliente_nombre}</p>
      <hr>

      <table style="width:100%; border-collapse: collapse;">
        <thead>
          <tr>
            <th style="border-bottom:1px solid #000;">Producto</th>
            <th style="border-bottom:1px solid #000;">Cant.</th>
            <th style="border-bottom:1px solid #000;">Precio</th>
            <th style="border-bottom:1px solid #000;">Total</th>
          </tr>
        </thead>

        <tbody>
          ${detalles
            .map(
              (d: any) => `
            <tr>
              <td>${d.producto_nombre}</td>
              <td>${d.cantidad}</td>
              <td>$${d.precio_unitario}</td>
              <td>$${(d.cantidad * d.precio_unitario).toFixed(2)}</td>
            </tr>
          `
            )
            .join('')}
        </tbody>
      </table>

      <hr>
      <h3 style="text-align:right;">TOTAL: $${venta.total}</h3>
    `;

      const ventana = window.open('', '_blank');
      ventana!.document.write(contenido);
      ventana!.print();
    });
  }
}
