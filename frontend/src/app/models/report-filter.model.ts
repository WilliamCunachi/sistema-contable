export interface ReportFilter {
  tipo: 'ventas' | 'compras' | 'inventario' | 'ganancias';
  rango: '7dias' | 'personalizado';
  fecha_inicio?: string;
  fecha_fin?: string;
}
