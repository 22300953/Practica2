# Backed Bliss

Proyecto Node.js con Express y MySQL para catalogo de postres, carrito de compra y generacion de recibos XML.

## Requisitos

- Docker y Docker Compose
- Node.js 18+

## Levantar MySQL con Docker

```bash
npm run docker:up
```

La base queda disponible con estos valores:

- Host: `127.0.0.1`
- Puerto: `3306`
- Base de datos: `backedbliss`
- Usuario: `backedbliss_user`
- Password: `backedbliss_pass`

Los datos iniciales se cargan automaticamente desde `docker/mysql/init/01-schema.sql` la primera vez que se crea el volumen.

## Levantar el backend

```bash
npm install
npm start
```

Si quieres cambiar la conexion, exporta las variables de `.env.example` en tu terminal antes de iniciar el servidor.

## Datos de prueba

- Usuario: `admin`
- Password: `1234`
- Usuario: `cliente_demo`
- Password: `demo123`

## Reiniciar la base desde cero

```bash
npm run docker:down
docker volume rm postres_mysql_data
npm run docker:up
```