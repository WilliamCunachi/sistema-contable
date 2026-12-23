import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import {  Router, RouterModule } from '@angular/router';
import { ProductoService } from '../../services/producto.service';
import { ProveedorService } from '../../services/proveedor.service';
import { ClienteService } from '../../services/cliente.service';
import { Chart, registerables } from 'chart.js';
import { VentaService } from '../../services/venta.service';

import * as echarts from 'echarts';
import { AuthService, Usuario } from '../../services/auth.service';
Chart.register(...registerables);

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './dashboard.component.html',
})
export class DashboardComponent implements OnInit {
  clientes: any[] = [];
  productos: any[] = [];
  proveedores: any[] = [];
  salesChart: any;
  totalVentas: number = 0;
  ultimasVentas: any[] = [];
  productosStockBajo: any[] = [];
productosSinStock: any[] = [];

totalStockBajo = 0;
totalSinStock = 0;
  usuarioActual: Usuario | null = null;


  constructor(
    private productosService: ProductoService,
    private proveedoresService: ProveedorService,
    private clientesService: ClienteService,
    private ventasService: VentaService,
    private authService: AuthService,
  private router: Router
  ) {}

  ngOnInit(): void {
    this.usuarioActual = this.authService.getUsuario();
    this.cargarProductos();
    this.cargarProveedores();
    this.cargarClientes();
    this.obtenerTotalVentas(); 
    this.obtenerDatosYdibujarGrafico();
    this.cargarUltimasVentas();  // 👈 AQUI

  }
  cargarUltimasVentas() {
  this.ventasService.getUltimasVentas().subscribe({
    next: (data) => (this.ultimasVentas = data),
    error: (err) => console.error('Error cargando últimas ventas', err)
  });
}

  obtenerTotalVentas() {
    this.ventasService.getTotalVentas().subscribe({
      next: (res) => {
        this.totalVentas = res.total || 0;
      },
      error: (err) => console.error('Error cargando total ventas', err),
    });
  }

  cargarClientes() {
    this.clientesService.getClientes().subscribe({
      next: (data) => (this.clientes = data),
      error: (err) => console.error(err),
    });
  }

  cargarProductos() {
  this.productosService.getProductos().subscribe({
    next: (data) => {
      this.productos = data;

      this.productosSinStock = data.filter(
        p => Number(p.stock ?? 0) <= 0
      );

      this.productosStockBajo = data.filter(
        p => Number(p.stock ?? 0) > 0 &&
             Number(p.stock ?? 0) <= 5
      );

      this.totalSinStock = this.productosSinStock.length;
      this.totalStockBajo = this.productosStockBajo.length;
    },
    error: (err) => console.error('Error cargando productos', err)
  });
}
  cargarProveedores() {
    this.proveedoresService.getProveedores().subscribe({
      next: (data) => (this.proveedores = data),
      error: (err) => console.error(err),
    });
  }

  obtenerDatosYdibujarGrafico() {
    this.ventasService.getVentasMensuales().subscribe((data) => {
      const meses = [
        'Ene',
        'Feb',
        'Mar',
        'Abr',
        'May',
        'Jun',
        'Jul',
        'Ago',
        'Sep',
        'Oct',
        'Nov',
        'Dic',
      ];

      const labels = data.map((d) => meses[d.mes - 1]);
      const valores = data.map((d) => d.total);

      this.dibujarGrafico(labels, valores);
    });
  }

  dibujarGrafico(labels: string[], valores: number[]) {
    const chartDom = document.getElementById('salesChart')!;
    const salesChart = echarts.init(chartDom);

    const salesOption = {
      color: ['#3b82f6'],
      tooltip: {
        trigger: 'axis',
        axisPointer: { type: 'cross' },
      },
      grid: {
        left: '3%',
        right: '4%',
        bottom: '3%',
        containLabel: true,
      },
      xAxis: {
        type: 'category',
        data: labels,
      },
      yAxis: {
        type: 'value',
        axisLabel: {
          formatter: '${value}',
        },
      },
      series: [
        {
          name: 'Ventas',
          type: 'line',
          smooth: true,
          data: valores,
          areaStyle: {
            opacity: 0.3,
          },
        },
      ],
    };

    salesChart.setOption(salesOption);
  }
  cerrarSesion(): void {
  this.authService.logout();
  this.router.navigate(['/login']);
}
}
