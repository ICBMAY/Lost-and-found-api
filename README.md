# Campus Lost and Found - Backend API

Express + MySQL REST API for recording lost-and-found items.

## Setup
1. Install Node.js 18+ and MySQL 8+.
2. Create the database and sample data: `mysql -u root -p < schema.sql`
3. Copy `.env.example` to `.env` and set `DB_PASSWORD` (and other values if needed).
4. `npm install`
5. `npm start` (server runs on http://localhost:3000)
6. In Postman: import `postman/Lost_and_Found_API.postman_collection.json`, then run it with the Collection Runner (folders in order).

## Item fields
| Field | Type | Notes |
|---|---|---|
| id | integer | auto-generated |
| name | string | required, max 100 |
| description | string/null | optional, max 2000 |
| category | string | required: electronics, keys, documents, books, clothing, bags, other |
| location_found | string | required, max 150 |
| date_found | string | required, `YYYY-MM-DD`, not in the future |
| is_claimed | boolean | optional, default false |
| created_at / updated_at | timestamp | set by MySQL |

## Endpoints
| Operation | Method & path | Success | Errors |
|---|---|---|---|
| Get all items | GET `/api/items` (optional `?category=keys&claimed=false`) | 200 | 400 bad filter |
| Get one item | GET `/api/items/:id` | 200 | 400 bad id, 404 not found |
| Add item | POST `/api/items` | 201 (+ Location header) | 400 validation / malformed JSON |
| Update item (full) | PUT `/api/items/:id` | 200 | 400, 404 |
| Update item (partial) | PATCH `/api/items/:id` | 200 | 400, 404 |
| Delete item | DELETE `/api/items/:id` | 204 | 400, 404 |

Error responses look like `{ "error": "Validation failed", "details": ["name is required"] }`.

## Security notes
- All SQL uses parameterised queries (`?` placeholders); PATCH column names come from a fixed whitelist.
- Input is validated (types, lengths, enum, real calendar dates); unknown fields are rejected.
- DB credentials live in `.env` (git-ignored). Body size is limited; internal errors are not leaked to clients.
