export interface Producto {
  id_producto?: number;
  nombre: string;
  descripcion?: string;
  id_categoria: number;
  precio_compra: number;
  precio_venta: number;
  stock?: number;
  fecha_creacion?: string;
  categoria_nombre?: string; 
}
