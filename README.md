# Assignment 2 - Recipes API with Express (MVC)
 
- **Full name:** Daniyal Akylbek
- **Group:** SE-2530
- **Last digit of student ID:** 3
- **Variant:** 3 - Recipes (`/api/recipes`), filter by `difficulty`
 
Assignment 1 (pure Node.js `http`) rebuilt with Express 5 in an MVC-style structure with custom middleware. Records are stored in `data/recipes.json`.
 
## Install and run
 
Requires Node.js 22 or newer.
 
```bash
npm install
npm start        # node src/server.js
npm run dev      # node --watch src/server.js
```
 
The server listens on `process.env.PORT`, or on port 3000 if it is not set.
 
## Endpoints
 
| Method | Path | Description | Success | Errors |
|--------|------|-------------|---------|--------|
| GET | `/` | API info | 200 | - |
| GET | `/api/recipes` | List recipes, optional `?difficulty=` filter | 200 | - |
| GET | `/api/recipes/:id` | Get one recipe | 200 | 404 |
| POST | `/api/recipes` | Create a recipe | 201 + `Location` | 400 |
| PUT | `/api/recipes/:id` | Replace a recipe (all fields required) | 200 | 400, 404 |
| PATCH | `/api/recipes/:id` | Update only the fields sent | 200 | 400, 404 |
| DELETE | `/api/recipes/:id` | Delete a recipe | 204 | 404 |
 
An unsupported method on a known path returns 405 with an `Allow` header. An unknown path returns 404. Validation runs before the controller, so an invalid body returns 400 even when the id does not exist.
 
## Project structure
 
```
src/
  app.js          creates the app, registers middleware and routes
  server.js       reads PORT and starts the app
  routes/         recipes.routes.js (method + path -> middleware + controller)
  controllers/    recipes.controller.js, info.controller.js
  models/         recipes.model.js (fs/promises data access and validation rules)
  middleware/     requestId, logger, validate, methodNotAllowed, notFound, errorHandler
data/recipes.json
postman/assignment2.postman_collection.json
```
 
## Architecture
 
Every request first passes through the `requestId` middleware, which sets `req.id` and the `X-Request-Id` header, then through the `logger`, which logs the request when the response finishes, and `express.json()`, which parses the body. The router mounted at `/api/recipes` matches the method and path and runs the `validate` middleware (for POST, PUT and PATCH), which applies the rules from the model. The controller then reads `req`, calls the model, chooses the status code and sends the JSON response; only the model touches the file with `fs/promises`. If no route matches, `notFound` returns a JSON 404, and any error thrown in the chain (including async errors) reaches the single four-argument `errorHandler`, which is registered last.
 
## What Express replaced
 
1. **Body parsing:** `express.json()` replaces my `parseBody()` that collected stream chunks and called `JSON.parse` by hand.
2. **Routing:** `express.Router()` and `router.route()` replace the regular-expression route table and `findRoute()`, and `req.params.id` replaces manual extraction of `:id`.
3. **Query and URL parsing:** `req.query` replaces `new URL(req.url, ...)` and `searchParams`.
4. **Responses:** `res.status(...).json(...)` and `res.set(...)` replace my `sendJson()` helper that set `writeHead` and `JSON.stringify`.
5. **Error handling:** a centralized error-handling middleware replaces the top-level `try/catch`, and Express 5 forwards errors from async functions to it, so controllers need no `try/catch`.
6. **405 handling:** `router.route(path).all(...)` replaces my manual method check that built the `Allow` header.
 
## Testing
 
Import `postman/assignment2.postman_collection.json` into Postman and run the requests in order. It contains all endpoints, a filter request and 5 error cases: invalid JSON, validation error, record not found (404), unsupported method (405) and unknown path (404).
 
## AI usage statement
 
I used **Claude (Anthropic)** as a learning and coding assistant for this assignment:
 
- to explain the assignment requirements and how to split the Assignment 1 code into MVC layers;
- to help debug start-up errors (missing `module.exports`);
- to generate the Postman collection and a draft of this README.
 
I ran and tested all endpoints myself, reviewed the code, and I can explain how it works.
