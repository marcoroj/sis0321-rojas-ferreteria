# SIS-0321 · Ferretería: productos sin rotación
 
Proyecto de aula para una ferretería. API REST con Java y Spring Boot, frontend en Angular y base de datos PostgreSQL 18.7. La API y la base se ejecutan en Docker. Los datos de ejemplo son ficticios.
 
**Autor:** Marco Rojas
 
## 1. Datos generales del proyecto
 
| Dato | Detalle |
| --- | --- |
| **Nombre** | Ferretería · Productos sin rotación |
| **Código de curso** | SIS-0321 |
| **Tipo de proyecto** | Proyecto de aula |
| **Caso de negocio** | Detectar productos que superan el tiempo máximo sin venderse |
| **Pregunta base** | ¿Qué productos debo liquidar o dejar de comprar hoy? |
| **Arquitectura** | Capas: Controller, Service y Repository |
| **Backend** | Java 21 y Spring Boot |
| **Frontend** | Angular |
| **Base de datos** | PostgreSQL 18.7 |
| **Acceso a datos** | Spring Data JPA (Hibernate) |
| **Contenedores** | Docker y Docker Compose |
| **Documentación** | Diagramas UML en `docs/` |
 
## 2. Objetivo general
 
Implementar un sistema que permita al dueño de una ferretería saber qué productos superaron el tiempo máximo sin venderse, usando las compras y ventas registradas en una sola base de datos relacional, sin permitir ventas mayores al stock disponible.
 
## 3. Objetivos específicos
 
1. Modelar productos, compras y ventas.
2. Calcular el stock a partir de las compras y ventas, sin almacenarlo.
3. Rechazar las ventas con cantidad mayor al stock disponible.
4. Calcular los días sin venta a una fecha de corte y generar alertas según el umbral de cada producto.
5. Mostrar los resultados en una interfaz web.
6. Contenerizar la API y la base de datos, y documentar el diseño.
 
## 4. Desarrollo
 
### 4.1. Entidades
 
| Entidad | Atributos |
| --- | --- |
| `Producto` | id, nombre, diasMaxSinVenta (puede ser `NULL`) |
| `Compra` | id, producto, cantidad, fecha |
| `Venta` | id, producto, cantidad, fecha |
 
### 4.2. Capas del backend
 
- **Controller:** recibe las peticiones HTTP y devuelve las respuestas.
- **Service:** aplica las reglas de negocio.
- **Repository:** consulta y guarda en PostgreSQL.
 
### 4.3. Reglas de negocio
 
| Regla | Cálculo |
| --- | --- |
| Stock | total comprado − total vendido |
| Rechazo | cantidad de la venta > stock |
| Días sin venta | fecha de corte − fecha de la última venta |
| Alerta | días sin venta > diasMaxSinVenta |
| Brecha | días sin venta − diasMaxSinVenta |
 
Un producto sin umbral (`NULL`) no genera alerta. Si los días sin venta son iguales al umbral, tampoco.
 
### 4.4. API HTTP
 
| Método y ruta | Resultado |
| --- | --- |
| GET /salud | Estado y versión de PostgreSQL |
| GET /api/productos | Lista de productos |
| GET /api/productos/{id} | Un producto |
| POST /api/productos | Crea un producto |
| PUT /api/productos/{id} | Actualiza un producto |
| DELETE /api/productos/{id} | Elimina un producto |
| GET /api/compras | Lista de compras |
| POST /api/compras | Registra una compra |
| GET /api/ventas | Lista de ventas |
| POST /api/ventas | Registra una venta si hay stock |
| GET /api/alertas?fechaCorte=AAAA-MM-DD | Productos en alerta y brecha total |
 
Respuestas de error principales: `400` datos inválidos, `404` producto inexistente y `409` stock insuficiente.
 
### 4.5. Base de datos
 
`db/init.sql` crea las tablas `producto`, `compra` y `venta` con sus restricciones. Se ejecuta solo al inicializar un volumen nuevo.
 
### 4.6. Docker y documentación
 
- `Dockerfile` compila con Maven y JDK 21, y ejecuta con JRE 21.
- `compose.yaml` define los servicios `api` y `db`, y espera una base saludable antes de arrancar la API.
- `docs/` reúne la plantilla de trabajo, la guía del MCP de Trello y los diagramas UML (casos de uso, clases, componentes, despliegue, estados, objetos, paquetes, actividades y secuencia).
 
## 5. Arrancar
 
Con Docker Desktop iniciado, abre una terminal en `src/backend`:
 
```
docker compose up --build -d
docker compose ps
```
 
La primera ejecución descarga las imágenes y las dependencias, por lo que puede tardar varios minutos. Abre <http://localhost:8080/salud> y comprueba que `postgres` empieza por `18.7`.
 
La API escucha solo en la máquina anfitriona y PostgreSQL queda en la red interna de Compose. Si el puerto 8080 está ocupado, crea un archivo `.env` con `API_PORT=8081` (el frontend también debe apuntar a ese puerto). La contraseña predeterminada es solo para uso local; para otro entorno define `POSTGRES_PASSWORD` antes de crear el volumen.
 
Para el frontend, abre otra terminal en la carpeta de Angular:
 
```
npm install
ng serve
```
 
Luego abre <http://localhost:4200>.
 
Para detener los servicios y conservar los datos usa `docker compose down`.
 
## 6. Caso de prueba (dataset dorado)
 
En una base nueva, entra a PostgreSQL desde `src/backend`:
 
```
docker compose exec db psql -U marco_pg -d ferreteria2_db
```
 
Carga los datos:
 
```sql
INSERT INTO producto (nombre, dias_max_sin_venta) VALUES ('P1', 60), ('P2', 60), ('P3', NULL);
INSERT INTO compra (producto_id, cantidad, fecha) VALUES (1, 10, '2026-07-01'), (2, 10, '2026-07-01'), (3, 10, '2026-07-01');
INSERT INTO venta (producto_id, cantidad, fecha) VALUES (1, 1, '2026-09-18'), (2, 1, '2026-10-23'), (3, 1, '2026-07-25');
```
 
Con fecha de corte **2026-12-22**:
 
| Producto | Días sin venta | Umbral | Resultado |
| --- | --- | --- | --- |
| P1 | 95 | 60 | Alerta, brecha 35 |
| P2 | 60 | 60 | Sin alerta (igualdad) |
| P3 | 150 | NULL | Sin alerta |
 
Resumen esperado: 1 producto en alerta y brecha total de 35 días. Una venta de 20 unidades de P1 debe devolver HTTP 409 y conservar el stock en 9.
 
## 7. Limitaciones
 
- No tiene inicio de sesión.
- Los productos que nunca se vendieron no generan alerta.
- No bloquea ventas simultáneas del mismo producto, que podrían superar el stock.
 
## 8. Video de defensa
 
[Ver video](https://youtu.be/f0FomMC-jVA)
 