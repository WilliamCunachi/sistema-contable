import { CommonModule } from "@angular/common";
import { Component, OnInit } from "@angular/core";
import { FormsModule } from "@angular/forms";
import { ProveedorFormComponent } from "../proveedor-from/proveedor-form.component";
import { RouterModule } from "@angular/router";
import { Proveedor } from "../../../models/proveedor.model";
import { ProveedorService } from "../../../services/proveedor.service";

@Component({
    selector: 'app-proveedor-list',
    standalone: true,
    imports: [CommonModule, FormsModule, ProveedorFormComponent, RouterModule],
    templateUrl: './proveedor-list.component.html'

})
 export class ProveedorListComponent implements OnInit {
    proveedores: Proveedor[]=[];
    proveedoresFiltrados: Proveedor[]=[];
    
    mostrarModal = false;
    proveedorEditar: Proveedor| null = null;
    filtrarNombre: string='';
    
    constructor(
        private proveedorService: ProveedorService
    ){}
    ngOnInit(): void {
        this.cargarProveedores();

    }
    cargarProveedores(): void{
        this.proveedorService.getProveedores().subscribe({
            next:(data)=> {
                this.proveedores= data;
                this.proveedoresFiltrados= data;
            },
            error: (err)=> console.error('Error al cargar proveedores:',err)
        });
    }
    // 
    filtrarProveedores (): void{
        const nombre = this.filtrarNombre.toLocaleLowerCase()
        this.proveedoresFiltrados = this.proveedores.filter((p)=> {
        const coincideNombre = p.nombre.toLowerCase().includes(nombre);
        return coincideNombre;
});
    }
    abrirModalCrear():void{
        this.proveedorEditar= null;
        this.mostrarModal=true;
    }
    
    abrirModalEditar(proveedor: Proveedor): void{
        this.proveedorEditar = {...proveedor};
        this.mostrarModal = true;
    }
    cerrarModal(): void{
        this.mostrarModal= false;
        this.cargarProveedores();
    }
    eliminarProveedor(id:number): void{
        if(confirm('seguro que desea eliminar este proveedor')){
            this.proveedorService.deleteProveedor(id).subscribe({
                next:() => {
                    alert('Proveedor eliminado correctamente');
                    this.cargarProveedores();
                },
error: (err) => console.error('Error al eliminar proveedor', err)
            });
        }
    }


 }