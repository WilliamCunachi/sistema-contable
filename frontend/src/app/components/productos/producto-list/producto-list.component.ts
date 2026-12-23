import { Component, OnInit } from '@angular/core';
import { ProductoService } from '../../../services/producto.service';
import { Producto } from '../../../models/producto.model';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ProductoFormComponent } from '../producto-form/producto-form.component';
import { RouterModule } from '@angular/router';
import { CategoriaService } from '../../../services/categoria.service';

@Component({
  selector: 'app-producto-list',
  standalone: true,
  imports: [CommonModule, FormsModule, ProductoFormComponent, RouterModule],
  templateUrl: './producto-list.component.html',
  styleUrls: ['./producto-list.component.css']
})
export class ProductoListComponent implements OnInit {
  productos: Producto[] = [];
  productosFiltrados: Producto[] = [];
  categorias: any[] = [];

  mostrarModal = false;
  productoEditar: Producto | null = null;

  filtroNombre: string = '';
  filtroCategoria: string = 'Todas';




  constructor(
    private productoService: ProductoService,
    private categoriaService: CategoriaService
  ) {}

  ngOnInit(): void {
    this.cargarProductos();
    this.cargarCategorias();
  }

  cargarProductos(): void {
    this.productoService.getProductos().subscribe({
      next: (data) => {
        this.productos = data;
        this.productosFiltrados = data;
      },
      error: (err) => console.error('Error al cargar productos:', err)
    });
  }

  cargarCategorias(): void {
    this.categoriaService.getCategorias().subscribe({
      next: (data) => (this.categorias = data),
      error: (err) => console.error('Error al cargar categorías:', err)
    });
  }

  // 🔍 ESTA FUNCIÓN ES LA CLAVE (asegúrate que esté DENTRO de la clase)
  filtrarProductos(): void {
    const nombre = this.filtroNombre.toLowerCase();
    const categoria = this.filtroCategoria;

    this.productosFiltrados = this.productos.filter((p) => {
      const coincideNombre = p.nombre.toLowerCase().includes(nombre);
      const coincideCategoria =
        categoria === 'Todas' || p.categoria_nombre === categoria;
      return coincideNombre && coincideCategoria;
    });
  }

  abrirModalCrear(): void {
    this.productoEditar = null;
    this.mostrarModal = true;
  }

  abrirModalEditar(producto: Producto): void {
    this.productoEditar = { ...producto };
    this.mostrarModal = true;
  }

  cerrarModal(): void {
    this.mostrarModal = false;
    this.cargarProductos();
  }

  eliminarProducto(id: number): void {
    if (confirm('¿Seguro que deseas eliminar este producto?')) {
      this.productoService.deleteProducto(id).subscribe({
        next: () => {
          alert('🗑️ Producto eliminado correctamente');
          this.cargarProductos();
        },
        error: (err) => console.error('Error al eliminar producto:', err)
      });
    }
  }
}
