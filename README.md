Descripción

TURNO es un sistema web para restaurantes que permite:

Crear productos con imagen
Registrar pedidos por mesa
Visualizar pedidos en cocina (KDS)
Flujo cliente vía QR (en desarrollo)
🧱 Tecnologías
Backend:   .NET 9 + Entity Framework + PostgreSQL
Frontend:  React + Vite + TypeScript
BD:        PostgreSQL
⚙️ REQUISITOS (INSTALAR ANTES)

Instala TODO esto:

Node.js (v18 o superior)
.NET SDK 9
PostgreSQL
Git

Verificar:

node -v
dotnet --version
psql --version
📥 CLONAR PROYECTO
git clone https://github.com/Jav1erN/TURNOV1.git
cd TURNOV1
🗄️ BASE DE DATOS (OBLIGATORIO)
1. Crear base de datos
CREATE DATABASE turno_db;
2. Ejecutar SCRIPT COMPLETO

Abre PostgreSQL y ejecuta:

-- =========================
-- TABLA MESAS
-- =========================
CREATE TABLE "Mesas" (
    "Id" SERIAL PRIMARY KEY,
    "Numero" INT NOT NULL
);

-- Insertar 20 mesas
INSERT INTO "Mesas" ("Numero")
SELECT generate_series(1,20);

-- =========================
-- TABLA PRODUCTOS
-- =========================
CREATE TABLE "Productos" (
    "Id" SERIAL PRIMARY KEY,
    "Nombre" VARCHAR(100) NOT NULL,
    "Descripcion" VARCHAR(200) NOT NULL,
    "Precio" DECIMAL(10,2) NOT NULL,
    "ImagenUrl" VARCHAR(200),
    "Disponible" BOOLEAN DEFAULT TRUE,
    "FechaCreacion" TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    "Stock" INT DEFAULT 0,                 -- <-- NUEVO: Control numérico de raciones
    "ControlaStock" BOOLEAN DEFAULT FALSE  -- <-- NUEVO: Interruptor de restricción en cocina
);


-- =========================
-- TABLA PEDIDOS
-- =========================
CREATE TABLE "Pedidos" (
    "PedidoId" SERIAL PRIMARY KEY,
    "MesaId" INT NOT NULL,
    "Fecha" TIMESTAMP NOT NULL,
    "Estado" VARCHAR(50) NOT NULL,
    FOREIGN KEY ("MesaId") REFERENCES "Mesas"("Id")
);

-- =========================
-- TABLA DETALLE PEDIDO
-- =========================
CREATE TABLE "PedidoDetalles" (
    "PedidoDetalleId" SERIAL PRIMARY KEY,
    "PedidoId" INT NOT NULL,
    "ProductoId" INT NOT NULL,
    "Cantidad" INT NOT NULL,
    "Precio" DECIMAL(10,2) NOT NULL,
    FOREIGN KEY ("PedidoId") REFERENCES "Pedidos"("PedidoId"),
    FOREIGN KEY ("ProductoId") REFERENCES "Productos"("Id")
);
🔧 CONFIGURAR BACKEND
📍 Ruta:
cd Turno.Api
Editar:
appsettings.json
"ConnectionStrings": {
  "DefaultConnection": "Host=localhost;Port=5432;Database=turno_db;Username=postgres;Password=TU_PASSWORD"
}
Ejecutar backend
dotnet run

Debe mostrar:

Now listening on: http://localhost:5080
Verificar backend

Abrir:

http://localhost:5080/api/producto
🎨 CONFIGURAR FRONTEND
📍 Ruta:
cd ../turno-web
Instalar dependencias
npm install
Ejecutar frontend
npm run dev

Abrir:

http://localhost:5173
📡 ENDPOINTS IMPORTANTES
Productos
GET    /api/producto
POST   /api/producto/crear-con-imagen
PUT    /api/producto/{id}
DELETE /api/producto/{id}
Pedidos
POST   /api/pedido
GET    /api/pedido
PUT    /api/pedido/{id}/estado
🖼️ IMÁGENES

Se guardan en:

Turno.Api/wwwroot/images

Se acceden así:

http://localhost:5080/images/archivo.jpg

Problema	Causa
Imagen no aparece	Backend no envía URL completa
Error 500	BD mal configurada
No aparecen pedidos	GET mal implementado
Pantalla blanca	Router mal
Imagen rota	UseStaticFiles() faltante
