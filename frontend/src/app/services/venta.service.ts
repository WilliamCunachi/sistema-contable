import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class VentaService {
  private apiUrl = 'http://localhost:3000/api/ventas';

  constructor(private http: HttpClient) {}

  // ✅ Registrar una compra completa (compra + detalles)
  registrarVentaCompleta(venta: any): Observable<any> {
    return this.http.post(`${this.apiUrl}/completa`, venta);
  }

  // ✅ Obtener todas las ventas
  getVentas(): Observable<any[]> {
    return this.http.get<any[]>(this.apiUrl);
  }
  // ✅ eliminar todas las ventas

  deleteVenta(id: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/${id}`);
  }
  // ✅ Obtener una venta por ID (con detalles)
  getVentaById(id: number): Observable<any> {
    return this.http.get(`${this.apiUrl}/${id}`);
  }

  // ✅ Actualizar venta completa
  updateVenta(id: number, venta: any): Observable<any> {
    return this.http.put(`${this.apiUrl}/${id}`, venta);
  }
  getVentasMensuales(): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/ventas-mensuales`);
  }
  getTotalVentas(): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/total/ventas`);
  }
  getUltimasVentas() {
  return this.http.get<any[]>(`${this.apiUrl}/ultimas`);
}

}
