import pool from "../config/db.js" ;
import PDFDocument from "pdfkit";


// helper: calcula rango de fechas según filtro
const calcularRango = (filtro) => {
  const hoy = new Date();
  hoy.setHours(23,59,59,999);
  if (filtro.rango === '7dias') {
    const inicio = new Date();
    inicio.setDate(hoy.getDate() - 6); // últimos 7 días incluye hoy
    inicio.setHours(0,0,0,0);
    return { fecha_inicio: inicio.toISOString().slice(0,19).replace('T',' '), fecha_fin: hoy.toISOString().slice(0,19).replace('T',' ') };
  }
  // personalizado
  if (filtro.fecha_inicio && filtro.fecha_fin) {
    const inicio = new Date(filtro.fecha_inicio);
    inicio.setHours(0,0,0,0);
    const fin = new Date(filtro.fecha_fin);
    fin.setHours(23,59,59,999);
    return { fecha_inicio: inicio.toISOString().slice(0,19).replace('T',' '), fecha_fin: fin.toISOString().slice(0,19).replace('T',' ') };
  }
  // fallback: todo el tiempo
  return { fecha_inicio: null, fecha_fin: null };
};

// obtiene suma de costos operativos en rango
const obtenerCostosOperativos = async (fecha_inicio, fecha_fin) => {
  try {
    // Si la tabla no existe o no hay filas, retornará 0
    if (!fecha_inicio || !fecha_fin) {
      const [rows] = await pool.query(`SELECT IFNULL(SUM(monto),0) AS total FROM CostosOperativos`);
      return Number(rows[0].total) || 0;
    } else {
      const [rows] = await pool.query(
        `SELECT IFNULL(SUM(monto),0) AS total FROM CostosOperativos WHERE fecha BETWEEN ? AND ?`,
        [fecha_inicio, fecha_fin]
      );
      return Number(rows[0].total) || 0;
    }
  } catch (err) {
    // Si la tabla no existe, devolver 0
    return 0;
  }
};

export const generarReporte = async (req, res) => {
  try {
    const filtro = req.body;
    const { fecha_inicio, fecha_fin } = calcularRango(filtro);

    if (filtro.tipo === 'ventas' || filtro.tipo === 'ganancias') {
      // ventas: ingresos, costos (según precio_compra), ganancia, margen
      let sql = `
        SELECT 
          IFNULL(SUM(dv.cantidad * dv.precio_unitario),0) AS ingresos_totales,
          IFNULL(SUM(dv.cantidad * p.precio_compra),0) AS costo_total
        FROM DetalleVentas dv
        JOIN Productos p ON dv.id_producto = p.id_producto
        JOIN Ventas v ON dv.id_venta = v.id_venta
      `;
      const params = [];
      if (fecha_inicio && fecha_fin) {
        sql += ` WHERE v.fecha_venta BETWEEN ? AND ?`;
        params.push(fecha_inicio, fecha_fin);
      }

      const [rows] = await pool.query(sql, params);
      const ingresos = Number(rows[0].ingresos_totales) || 0;
      const costo = Number(rows[0].costo_total) || 0;
      const ganancia_neta = ingresos - costo;
      const margen = ingresos > 0 ? Number(((ganancia_neta / ingresos) * 100).toFixed(2)) : 0;

      // costos operativos (si existen)
      const costos_operativos = await obtenerCostosOperativos(fecha_inicio, fecha_fin);
      const ganancia_final = ganancia_neta - costos_operativos;

      const respuesta = {
        tipo: filtro.tipo,
        desde: fecha_inicio,
        hasta: fecha_fin,
        ingresos_totales: ingresos,
        costo_total: costo,
        ganancia_neta,
        margen_ganancia: margen,
        costos_operativos,
        ganancia_final
      };

      return res.json(respuesta);
    }

   if (filtro.tipo === 'compras') {
  let sql = `
    SELECT
      IFNULL(SUM(dc.cantidad * dc.precio_unitario),0) AS total_compras,
      COUNT(DISTINCT c.id_compra) AS numero_compras,
      IFNULL(SUM(dc.cantidad),0) AS productos_comprados
    FROM DetalleCompras dc
    JOIN Compras c ON dc.id_compra = c.id_compra
  `;

  const params = [];

  if (fecha_inicio && fecha_fin) {
    sql += ` WHERE c.fecha_compra BETWEEN ? AND ?`;
    params.push(fecha_inicio, fecha_fin);
  }

  const [rows] = await pool.query(sql, params);

  const total_compras = Number(rows[0].total_compras) || 0;
  const numero_compras = Number(rows[0].numero_compras) || 0;
  const productos_comprados = Number(rows[0].productos_comprados) || 0;

  return res.json({
    tipo: "compras",
    desde: fecha_inicio,
    hasta: fecha_fin,
    total_compras,
    numero_compras,
    productos_comprados,
    costo_promedio_compra: numero_compras > 0 ? total_compras / numero_compras : 0,
    costo_promedio_producto: productos_comprados > 0 ? total_compras / productos_comprados : 0
  });
}

    if (filtro.tipo === 'inventario') {
  
  // 1) Lista con valor del inventario por producto
  const sqlItems = `
    SELECT 
      p.id_producto, 
      p.nombre, 
      p.stock, 
      p.precio_compra,
      p.precio_venta,
      (p.stock * p.precio_compra) AS valor_costo,
      (p.stock * p.precio_venta) AS valor_venta
    FROM Productos p
    ORDER BY p.nombre;
  `;
  const [items] = await pool.query(sqlItems);

  // Totales costo y venta
  const valor_total_costo = items.reduce((a, r) => a + Number(r.valor_costo || 0), 0);
  const valor_total_venta = items.reduce((a, r) => a + Number(r.valor_venta || 0), 0);
  const margen_total = valor_total_venta - valor_total_costo;

  // 2) Total productos registrados
  const [[{ total_productos }]] = await pool.query(`SELECT COUNT(*) AS total_productos FROM Productos;`);

  // 3) Productos sin stock
  const [[{ sin_stock }]] = await pool.query(`SELECT COUNT(*) AS sin_stock FROM Productos WHERE stock = 0;`);

  // 4) Productos con stock bajo
  const [[{ stock_bajo }]] = await pool.query(`SELECT COUNT(*) AS stock_bajo FROM Productos WHERE stock <= 5;`);

  return res.json({
    tipo: 'inventario',
    total_productos,
    sin_stock,
    stock_bajo,
    valor_total_costo,
    valor_total_venta,
    margen_total,
    items
  });
}


    return res.status(400).json({ mensaje: 'Tipo de reporte no válido' });

  } catch (error) {
    console.error('Error generarReporte:', error);
    return res.status(500).json({ mensaje: 'Error generando reporte' });
  }
};

// Generar PDF (usa el mismo filtro y lógica)
export const generarPDF = async (req, res) => {
  try {
    const filtro = req.body;
    // Reusar la función generarReporte: invocar internamente para obtener el JSON
    // Pero llamar a generarReporte directamente complicaría control de respuesta, así repetimos la lógica ligera:
    const { fecha_inicio, fecha_fin } = calcularRango(filtro);

    // Llamamos a generarReporte-like para obtener datos
    let data;
    // Reuse queries simplified here (could refactor to call generarReporte helper)
    if (filtro.tipo === 'ventas' || filtro.tipo === 'ganancias') {
      let sql = `
        SELECT 
          IFNULL(SUM(dv.cantidad * dv.precio_unitario),0) AS ingresos_totales,
          IFNULL(SUM(dv.cantidad * p.precio_compra),0) AS costo_total
        FROM DetalleVentas dv
        JOIN Productos p ON dv.id_producto = p.id_producto
        JOIN Ventas v ON dv.id_venta = v.id_venta
      `;
      const params = [];
      if (fecha_inicio && fecha_fin) {
        sql += ` WHERE v.fecha_venta BETWEEN ? AND ?`;
        params.push(fecha_inicio, fecha_fin);
      }
      const [rows] = await pool.query(sql, params);
      const ingresos = Number(rows[0].ingresos_totales) || 0;
      const costo = Number(rows[0].costo_total) || 0;
      const ganancia_neta = ingresos - costo;
      const margen = ingresos > 0 ? Number(((ganancia_neta / ingresos) * 100).toFixed(2)) : 0;
      const costos_operativos = await obtenerCostosOperativos(fecha_inicio, fecha_fin);
      const ganancia_final = ganancia_neta - costos_operativos;
      data = {
        tipo: filtro.tipo,
        desde: fecha_inicio,
        hasta: fecha_fin,
        ingresos_totales: ingresos,
        costo_total: costo,
        ganancia_neta,
        margen_ganancia: margen,
        costos_operativos,
        ganancia_final
      };
    } else if (filtro.tipo === 'compras') {
      let sql = `
        SELECT 
          IFNULL(SUM(dc.cantidad * dc.precio_unitario),0) AS total_compras
        FROM DetalleCompras dc
        JOIN Compras c ON dc.id_compra = c.id_compra
      `;
      const params = [];
      if (fecha_inicio && fecha_fin) {
        sql += ` WHERE c.fecha_compra BETWEEN ? AND ?`;
        params.push(fecha_inicio, fecha_fin);
      }
      const [rows] = await pool.query(sql, params);
      data = {
        tipo: 'compras',
        desde: fecha_inicio,
        hasta: fecha_fin,
        total_compras: Number(rows[0].total_compras) || 0
      };
    } else if (filtro.tipo === 'inventario') {
      const sql = `
        SELECT p.id_producto, p.nombre, p.stock, p.precio_compra, 
               (p.stock * p.precio_compra) AS valor_inventario
        FROM Productos p
        ORDER BY p.nombre;
      `;
      const [rows] = await pool.query(sql);
      const valor_total = rows.reduce((acc, r) => acc + Number(r.valor_inventario || 0), 0);
      data = { tipo: 'inventario', valor_total, items: rows };
    } else {
      return res.status(400).json({ mensaje: 'Tipo de reporte no válido' });
    }

    // Generar PDF simple con pdfkit
    const doc = new  PDFDocument ({ margin: 40 });
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename=reporte-${filtro.tipo}.pdf`);

    doc.fontSize(18).text('Reporte: ' + (data.tipo || ''), { align: 'center' });
    doc.moveDown();

    if (data.desde || data.hasta) {
      doc.fontSize(10).text(`Desde: ${data.desde || '---'}   Hasta: ${data.hasta || '---'}`);
      doc.moveDown();
    }

    if (data.tipo === 'ventas' || data.tipo === 'ganancias') {
      doc.fontSize(12).text(`Ingresos Totales: $${Number(data.ingresos_totales).toFixed(2)}`);
      doc.text(`Costo Total: $${Number(data.costo_total).toFixed(2)}`);
      doc.text(`Ganancia Neta: $${Number(data.ganancia_neta).toFixed(2)}`);
      doc.text(`Margen: ${Number(data.margen_ganancia).toFixed(2)}%`);
      doc.text(`Costos Operativos: $${Number(data.costos_operativos).toFixed(2)}`);
      doc.text(`Ganancia Final: $${Number(data.ganancia_final).toFixed(2)}`);
    } else if (data.tipo === 'compras') {
      doc.fontSize(12).text(`Total Compras: $${Number(data.total_compras).toFixed(2)}`);
    } else if (data.tipo === 'inventario') {
      doc.fontSize(12).text(`Valor Total Inventario: $${Number(data.valor_total).toFixed(2)}`);
      doc.moveDown();
      // tabla simple
      data.items.forEach(item => {
        doc.text(`${item.nombre} — stock: ${item.stock} — valor: $${Number(item.valor_inventario).toFixed(2)}`);
      });
    }

    doc.end();
    doc.pipe(res);

  } catch (error) {
    console.error('Error generarPDF:', error);
    res.status(500).json({ mensaje: 'Error generando PDF' });
  }
};