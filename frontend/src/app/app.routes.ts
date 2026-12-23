import { Routes } from '@angular/router';

import { LoginComponent } from './components/login/login.component';
import { MainLayoutComponent } from './components/layout/main-layout.component';
import { DashboardComponent } from './components/dashboard/dashboard.component';
import { ProductoListComponent } from './components/productos/producto-list/producto-list.component';
import { CategoriaComponent } from './components/categoria/categoria.component';
import { ProveedorListComponent } from './components/proveedores/proveedor-list/proveedor-list.component';
import { CompraListComponent } from './components/compras/compra-list/compra-list.component';
import { CompraFormComponent } from './components/compras/compra-form/compra-form.component';
import { ClienteListComponent } from './components/clientes/cliente-list/cliente-list.component';
import { VentaListComponent } from './components/ventas/venta-list.component';
import { ReporteVentasComponent } from './components/reporte-ventas/reporte-ventas.component';
import { UsuariosComponent } from './components/usuarios/usuarios.component';

import { authGuard } from './guards/auth-guard';
import { adminGuard } from './guards/admin-guard';

export const routes: Routes = [
  // Ruta pública: SIN authGuard
  { path: 'login', component: LoginComponent },

  // Rutas protegidas: el authGuard del padre protege a todos los hijos
  {
    path: '',
    component: MainLayoutComponent,
    canActivate: [authGuard],
    children: [
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
      { path: 'dashboard', component: DashboardComponent },
      { path: 'productos', component: ProductoListComponent },
      { path: 'proveedores', component: ProveedorListComponent },
      { path: 'categoria', component: CategoriaComponent },
      { path: 'compras', component: CompraListComponent },
      { path: 'compras/nueva', component: CompraFormComponent },
      { path: 'clientes', component: ClienteListComponent },
      { path: 'ventas', component: VentaListComponent },
      { path: 'reportes', component: ReporteVentasComponent },
      { path: 'usuarios', component: UsuariosComponent, canActivate: [adminGuard] },
    ],
  },

  // Cualquier ruta desconocida
  { path: '**', redirectTo: '' },
];