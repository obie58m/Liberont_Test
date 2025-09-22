# Products API (Docker + Node + PostgreSQL)

A **production-ready RESTful API** for managing product information.  
Supports full **CRUD**, **search by name**, **filter by price range**, and **pagination**.  

## Tech
- Node.js + TypeScript + Express
- PostgreSQL
- Docker + Docker Compose

## Run
- [Docker](https://docs.docker.com/get-docker/) (Engine ≥ 20.x)
- [Docker Compose](https://docs.docker.com/compose/) (v2 or built-in with Docker Desktop)
1. Copy `.env.example` to `.env` and adjust as needed.
2. Build & start the containers:
   ```bash
   docker compose up -d --build

## API Specifications
- Base URL
http://localhost:8080/api/v1

✅ Health
GET /health → { status: "ok" }

📌 **Create Product**
Endpoint : /products
Method : POST
Path Parameters : name(string), price(int)
`Request Body(JSON)`:
{
  "name": "Smartphone Case",
  "price": 1200
}
`Response (201)`:
{
  "data": {
    "id": "58",
    "name": "Smartphone Case",
    "price": 1200,
    "created_at": "2025-09-22T10:00:00.000Z",
    "updated_at": "2025-09-22T10:00:00.000Z"
  }
}
`Errors`: 400 – Invalid request body

📌 **Update Product**
Endpoint : /products/:id
Method : PUT
Path Parameters : id(Bigint), name(string), price(int)
`Request Body(JSON)`:
{
  "name": "Gaming Laptop",
  "price": 170000
}
`Response (200)`:
{
  "data": { "id": "1", "name": "Gaming Laptop", "price": 170000, "created_at": "...", "updated_at": "..." }
}
`Errors`: 
400 – Invalid request body
404 – Product not found

📌 **Delete Product**
Endpoint : /products/:id
Method : DELETE 
Path Parameters : id(Bigint)
`Response (204)`: (no body).
`Errors`:
400 – Invalid ID
404 – Product not found

📌 **Retrieve a list of existing products**
Endpoint : /products
Method : GET
`Response (200)` : All products

📌 **Search Products**
Endpoint : /products?name=smart&price_min=1000&price_max=2000
Method : GET
Path Parameters : name(string), price_min(int), price_min(max)
`Response (200)`:
{
   "data": [
         {
            "id": "58",
            "name": "Smartphone Case",
            "price": 1200,
            "created_at": "2025-09-22T20:46:05.429Z",
            "updated_at": "2025-09-22T21:29:23.977Z"
         }
    ],
}
`Errors`:
400 – Invalid query parameters

📌 **Get Single Product**
Endpoint : /products/:id
Method : GET
Path Parameters : id(Bigint)
`Response (200)`:
{
   "data": [
         {
            "id": "58",
            "name": "Smartphone Case",
            "price": 1200,
            "created_at": "2025-09-22T20:46:05.429Z",
            "updated_at": "2025-09-22T21:29:23.977Z"
         }
    ],
}
`Errors`:
400 – Invalid ID
404 – Not found