import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { ReportFilter } from '../models/report-filter.model';

@Injectable({ providedIn: 'root' })
export class ReportesService {
  private apiUrl = 'http://localhost:3000/api/reportes';

  constructor(private http: HttpClient) {}

  generarReporte(filtro: ReportFilter): Observable<any> {
    return this.http.post(`${this.apiUrl}/generar`, filtro);
  }

  exportarPDF(filtro: ReportFilter): Observable<Blob> {
    return this.http.post(`${this.apiUrl}/pdf`, filtro, {
      responseType: 'blob'
    });
  }
}