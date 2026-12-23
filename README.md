\# Sistema Contable – Gestión de Facturación e Inventario



Sistema web de gestión empresarial desarrollado para administrar los procesos de facturación, inventario, compras, ventas y usuarios de un negocio.



El proyecto utiliza una arquitectura separada entre frontend y backend, con una API REST para la comunicación entre ambos módulos.



\## Tecnologías utilizadas



\### Frontend

\- Angular

\- TypeScript

\- HTML5

\- CSS3



\### Backend

\- Node.js

\- Express

\- JavaScript

\- API REST



\### Base de datos

\- MySQL



\## Funcionalidades



\- Autenticación de usuarios.

\- Gestión de usuarios y permisos.

\- Administración de productos y categorías.

\- Gestión de clientes y proveedores.

\- Registro y control de compras.

\- Registro y control de ventas.

\- Reportes de ventas.

\- Control de inventario.



\## Estructura del proyecto



```text

sistema-contable/

├── backend/

│   └── src/

│       ├── config/

│       ├── controllers/

│       ├── middlewares/

│       └── routes/

├── frontend/

│   └── src/

│       └── app/

│           ├── components/

│           ├── guards/

│           ├── models/

│           └── services/

├── database/

│   └── sistema\_contable.sql

├── docs/

└── README.md

```



\## Instalación



\### 1. Clonar el repositorio



```bash

git clone https://github.com/WilliamCunachi/sistema-contable.git

cd sistema-contable

```



\### 2. Configurar el backend



```bash

cd backend

npm install

```



Crear un archivo `.env` en la carpeta `backend` con las variables de conexión a MySQL y configuración del servidor.



\### 3. Configurar el frontend



```bash

cd frontend

npm install

```



\### 4. Configurar la base de datos



\- Crear una base de datos MySQL llamada `sistema\_contable`.

\- Importar el archivo `database/sistema\_contable.sql` desde phpMyAdmin o MySQL.

\- Configurar las credenciales de conexión en el archivo `.env`.



\## Estado del proyecto



En desarrollo. Se continúa trabajando en nuevas funcionalidades, mejoras de seguridad y optimización de los módulos existentes.



\## Autor



\*\*William Cunachi\*\*



Proyecto desarrollado como parte de mi formación y crecimiento profesional en Ingeniería de Software.



