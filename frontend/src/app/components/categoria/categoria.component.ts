import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { CategoriaService } from '../../services/categoria.service';
import { Categoria } from '../../models/categoria.model';

@Component({
  selector: 'app-categoria',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './categoria.component.html',
})
export class CategoriaComponent implements OnInit {
  categorias: any[] = [];
  nuevaCategoria = { nombre:  '' };
  categoriasFiltrados: Categoria[] = [];
  filtroNombre: string = '';
  filtroCategoria: string = 'Todas';

  constructor(private categoriaService: CategoriaService) {}

  ngOnInit(): void {
    this.obtenerCategoria();
  }

  obtenerCategoria() {
    this.categoriaService.getCategorias().subscribe({
      next: (data) => (this.categorias = data),
      error: (err) => console.error(err),
    });
  }

  agregarCategoria() {
    if (!this.nuevaCategoria.nombre) return;
    this.categoriaService.addCategoria(this.nuevaCategoria).subscribe({
      next: () => {
        this.obtenerCategoria();
        this.nuevaCategoria = { nombre:  '' };
      },
      error: (err) => console.error(err),
    });
  }
   filtrarProductos(): void {
        const nombre = this.filtroNombre.toLowerCase();

    const categoria = this.filtroCategoria;

    this.categoriasFiltrados = this.categorias.filter((p) => {
      const coincideNombre = p.nombre.toLowerCase().includes(nombre);
      const coincideCategoria =
        categoria === 'Todas' || p.categoria_nombre === categoria;
      return coincideNombre && coincideCategoria;
    });
  }
}
