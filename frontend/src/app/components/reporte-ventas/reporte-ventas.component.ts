import { Component } from '@angular/core';
import {  DecimalPipe, CommonModule } from '@angular/common';
import { ReportesService } from '../../services/reportes.service';
import { ReportFilter } from '../../models/report-filter.model';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';

@Component({
  selector: 'app-reporte-ventas',
  standalone: true,
  imports: [  DecimalPipe, FormsModule, CommonModule, RouterModule ],
  templateUrl: './reporte-ventas.component.html',
})
export class ReporteVentasComponent {

  filtro: ReportFilter = {
    tipo: 'ventas',
    rango: '7dias'
  };
  cargando = false;
  reporte: any = null;

    constructor(private reporteService: ReportesService) {}

  generarReporte() {
    this.cargando = true;

    this.reporteService.generarReporte(this.filtro).subscribe({
      next: (data) => {
        this.reporte = data;
        this.cargando = false;
      },
      error: (e) => {
        console.error('Error en reporte', e);
        this.cargando = false;
      }
    });
  }

  exportarPDF() {
    this.reporteService.exportarPDF(this.filtro).subscribe((pdf) => {
      const url = window.URL.createObjectURL(pdf);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'reporte.pdf';
      a.click();
    });
  }
}
