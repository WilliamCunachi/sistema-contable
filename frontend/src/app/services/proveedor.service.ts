import { HttpClient } from "@angular/common/http";
import { Injectable } from "@angular/core";
import { Observable } from "rxjs";
import { Proveedor } from "../models/proveedor.model";

@Injectable({
    providedIn:'root'
})
export class ProveedorService {
    //  URL del backend 
  private apiUrl = 'http://localhost:3000/api/proveedores';
  constructor(private http: HttpClient){}
  getProveedores(): Observable< Proveedor[]> {
    return this.http.get<Proveedor[]>(this.apiUrl);
  }
  createProveedor(proveedor: Proveedor):Observable<Proveedor>{
    return this.http.post<Proveedor>(this.apiUrl,proveedor);
  }
  updateProveedor(id:number, proveedor:Proveedor): Observable<Proveedor>{
    return this.http.put<Proveedor>(`${this.apiUrl}/${id}`, proveedor);
  }
  deleteProveedor(id: number):Observable<any>{
    return this.http.delete(`${this.apiUrl}/${id}`);
    
  }

}