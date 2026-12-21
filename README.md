# API de Registro de Vuelos

## Con Docker
    cp .env.example .env   # cambia las claves
    docker compose up --build
Interfaz: http://localhost:8080 · API: http://localhost:3000/api
El script SQL se ejecuta solo la primera vez. Para reiniciar los datos: `docker compose down -v`.

## Sin Docker (Node 20+, MySQL 8)
    mysql -u root -p < db/schema.sql
    mysql -u root -p -e "CREATE USER 'vuelos'@'localhost' IDENTIFIED BY 'cambia_esta_clave'; GRANT ALL ON vuelos_db.* TO 'vuelos'@'localhost';"
    cd backend && cp .env.example .env && npm ci && npm start
Abrir http://localhost:3000

## Variables de entorno
PORT, DB_HOST, DB_PORT, DB_USER, DB_PASSWORD, DB_NAME y MYSQL_ROOT_PASSWORD (solo Docker).

## Endpoints y ejemplos
Errores: `{"error":"...","detalles":{"campo":"..."}}` con 400, 404, 409 o 500.

```http
@url = http://localhost:3000/api
### Listar con filtros y paginación
GET {{url}}/vuelos?origen=UIO&destino=GYE&estado=aterrizado&desde=2026-12-01&hasta=2026-12-31&page=1&limit=10
### Obtener uno
GET {{url}}/vuelos/1
### Crear (201; repetir da 409)
POST {{url}}/vuelos
Content-Type: application/json

{"numero_vuelo":"LA9999","aerolinea":"LATAM","origen":"UIO","destino":"GYE","fecha_salida":"2027-01-10T08:00","fecha_llegada":"2027-01-10T08:55","estado":"programado","capacidad":174,"precio_base":70}
### Actualizar (todos los campos)
PUT {{url}}/vuelos/1
Content-Type: application/json

{"numero_vuelo":"LA1401","aerolinea":"LATAM","origen":"UIO","destino":"GYE","fecha_salida":"2026-12-20T07:00","fecha_llegada":"2026-12-20T07:55","estado":"aterrizado","capacidad":180,"precio_base":75}
### Eliminar (204)
DELETE {{url}}/vuelos/2
### Estadísticas
GET {{url}}/estadisticas

```



## GitHub

link: https://github.com/edwinandrango06-ops/Andrango-Edwin-Examen-P2

