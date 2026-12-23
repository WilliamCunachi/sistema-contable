import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class CompraService {
  private apiUrl = 'http://localhost:3000/api/compras';

  constructor(private http: HttpClient) {}

  // ✅ Registrar una compra completa (compra + detalles)
  registrarCompraCompleta(compra: any): Observable<any> {
    return this.http.post(`${this.apiUrl}/completa`, compra);
  }

  // ✅ Obtener todas las compras
  getCompras(): Observable<any[]> {
    return this.http.get<any[]>(this.apiUrl);
  } 
    // ✅ eliminar todas las compras

   deleteCompra(id: number): Observable<any>{
    return this.http.delete(`${this.apiUrl}/${id}`);
   }
   // ✅ Obtener una compra por ID (con detalles)
getCompraById(id: number): Observable<any> {
  return this.http.get(`${this.apiUrl}/${id}`);
}

// ✅ Actualizar compra completa
updateCompra(id: number, compra: any): Observable<any> {
  return this.http.put(`${this.apiUrl}/${id}`, compra);
}
getTotalCompras()  {
    return this.http.get<any>(`${this.apiUrl}/total/compras`);
  }

}
