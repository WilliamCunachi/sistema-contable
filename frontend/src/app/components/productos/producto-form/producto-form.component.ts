import { Component, EventEmitter, Input, Output, OnChanges, SimpleChanges } from '@angular/core';
import { ProductoService } from '../../../services/producto.service';
import { Producto } from '../../../models/producto.model';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { Categoria } from '../../../models/categoria.model';
import { CategoriaService } from '../../../services/categoria.service';

@Component({
  selector: 'app-producto-form',
  standalone: true,
  imports: [FormsModule, CommonModule],
  templateUrl: './producto-form.component.html',
  styleUrls: ['./producto-form.component.css']
})
export class ProductoFormComponent implements OnChanges {
  @Input() productoEditar: Producto | null = null; // 🔹 Producto a editar
  @Output() cerrar = new EventEmitter<void>();     // 🔹 Evento para cerrar modal
  @Output() refrescar = new EventEmitter<void>();  // 🔹 Para recargar lista

  producto: Producto = {
    nombre: '',
    descripcion: '',
    id_categoria: 1,
    precio_compra: 0,
    precio_venta: 0,
    stock: 0
  };
  categorias: Categoria[] = [];

  constructor(
    private productoService: ProductoService , 
    private categoriaService: CategoriaService
  ) {}
   ngOnInit(): void {
    this.cargarCategorias();
    if (this.productoEditar) {
      this.producto = { ...this.productoEditar };
    }
  }

  cargarCategorias(): void {
    this.categoriaService.getCategorias().subscribe({
      next: (data) => (this.categorias = data),
      error: (err) => console.error('Error al cargar categorías:', err)
    });
  }


  ngOnChanges(changes: SimpleChanges): void {
    if (changes['productoEditar'] && this.productoEditar) {
      this.producto = { ...this.productoEditar }; // Carga los datos en el form
    }
  }

  guardarProducto(): void {
    // Si tiene id, es una edición
    if ((this.producto as any).id_producto) {
      this.productoService.updateProducto((this.producto as any).id_producto, this.producto).subscribe({
        next: () => {
          alert('✅ Producto actualizado correctamente');
          this.refrescar.emit();
          this.cerrar.emit();
        },
        error: (err) => console.error('❌ Error al actualizar producto:', err)
      });
    } else {
      this.productoService.createProducto(this.producto).subscribe({
        next: () => {
          alert('✅ Producto creado correctamente');
          this.refrescar.emit();
          this.cerrar.emit();
        },
        error: (err) => console.error('❌ Error al crear producto:', err)
      });
    }
  }
}
