import { HttpClient } from "@angular/common/http";
import { Injectable } from "@angular/core";
import { Observable } from "rxjs";
import { Cliente } from "../models/cliente.model";

@Injectable({
    providedIn:'root'
})
export class ClienteService {
    //  URL del backend 
  private apiUrl = 'http://localhost:3000/api/clientes';
  constructor(private http: HttpClient){}
  getClientes(): Observable< Cliente[]> {
    return this.http.get<Cliente[]>(this.apiUrl);
  }
  createCliente(cliente: Cliente):Observable<Cliente>{
    return this.http.post<Cliente>(this.apiUrl,cliente);
  }
  updateCliente(id:number, cliente:Cliente): Observable<Cliente>{
    return this.http.put<Cliente>(`${this.apiUrl}/${id}`, cliente);
  }
  deleteCliente(id: number):Observable<any>{
    return this.http.delete(`${this.apiUrl}/${id}`);
    
  }

}