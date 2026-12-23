import express from 'express';
import bodyParser from 'body-parser';
import cors from 'cors';
import dotenv from 'dotenv';
import usuarioRoutes from './routes/usuario.routes.js';
import productoRoutes from './routes/producto.routes.js';
import categoriaRoutes from './routes/categoria.routes.js';
import proveedorRoutes from './routes/proveedor.routes.js';
import comprasRoutes from './routes/compras.routes.js';
import clienteRoutes from './routes/cliente.routes.js';
import ventasRoutes from'./routes/ventas.routes.js';
import reportesRoutes from './routes/reporte.routes.js';
import setupRoutes from './routes/setup.routes.js';
import authRoutes from './routes/auth.routes.js';
dotenv.config();
const app = express();

app.use(cors());
app.use(bodyParser.json());

// Rutas de la API
app.use('/api/usuarios', usuarioRoutes);
app.use('/api/productos', productoRoutes);
app.use('/api/categoria', categoriaRoutes);
app.use('/api/proveedores',proveedorRoutes);
app.use('/api/compras', comprasRoutes);
app.use('/api/clientes',clienteRoutes);
app.use('/api/ventas',ventasRoutes);
app.use('/api/reportes', reportesRoutes);
app.use('/api/setup', setupRoutes);
app.use('/api/auth', authRoutes);

app.listen(process.env.PORT || 3000, () => {
  console.log("Servidor backend corriendo en el puerto", process.env.PORT || 3000);
});