# API de Deportes

API REST para administrar deportes usando Express, TypeScript, MongoDB y
Mongoose.

## Requisitos

- Node.js
- npm
- MongoDB disponible localmente o en un servicio externo

## Instalacion

```bash
npm install
```

Crea un archivo `.env` tomando como referencia `.env.example`:

```env
PORT=3000
MONGO_URI=mongodb://localhost:27017/api-deportes
```

## Comandos

```bash
npm run dev
npm run typecheck
npm run build
npm run start
npm run test
```

`npm run test` ejecuta el typecheck del proyecto.

## Endpoints

### Healthcheck

```http
GET /
```

Respuesta:

```txt
API running...
```

### Listar deportes

```http
GET /sports
```

Respuesta compatible actual:

```json
[
  {
    "_id": "665000000000000000000001",
    "name": "Football",
    "players": 11,
    "active": true
  }
]
```

Tambien soporta paginacion:

```http
GET /sports?page=1&limit=10
```

```json
{
  "data": [],
  "pagination": {
    "page": 1,
    "limit": 10,
    "total": 0,
    "totalPages": 0
  }
}
```

### Obtener un deporte

```http
GET /sports/:id
```

### Crear un deporte

```http
POST /sports
Content-Type: application/json
```

```json
{
  "name": "Basketball",
  "players": 5,
  "active": true
}
```

Reglas de validacion:

- `name`: string requerido, minimo 3 caracteres, maximo 30.
- `players`: numero entero requerido entre 1 y 50.
- `active`: boolean opcional, por defecto `true`.

### Crear deportes en lote

```http
POST /sports/bulk
Content-Type: application/json
```

```json
[
  {
    "name": "Tennis",
    "players": 1
  },
  {
    "name": "Volleyball",
    "players": 6,
    "active": true
  }
]
```

### Actualizar un deporte

```http
PUT /sports/:id
Content-Type: application/json
```

```json
{
  "players": 7
}
```

### Eliminar un deporte

```http
DELETE /sports/:id
```

## Errores

- `400`: payload, query params o ID invalido.
- `404`: deporte no encontrado.
- `409`: nombre duplicado.
- `500`: error interno.
# api-prueba
