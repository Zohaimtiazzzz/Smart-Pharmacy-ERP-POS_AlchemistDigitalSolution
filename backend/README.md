# MEDNEX backend (Phase 2)

Express + PostgreSQL API. **Status: syntax-checked only. Not yet run against a database.** Run the checks below on your machine and fix anything that fails before building on top of it.

## Requirements
Node.js 18+ and PostgreSQL 14+.

## Install and run
```bash
cd backend
npm install
cp .env.example .env          # then edit DATABASE_URL and JWT_SECRET
createdb mednex               # or create the database in pgAdmin
npm run migrate               # applies db/schema.sql, then db/migrations/*.sql
npm run seed                  # demo accounts + clearly marked DEMO data
npm run dev                   # http://localhost:4000  (use npm start in production)
```
Generate a JWT secret: `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"`
Hosted databases (Render, Neon, Supabase): set `DB_SSL=true`.
`npm run migrate:reset` wipes everything. Never run it on real data.

## Demo accounts (created by the seed script, change before any real use)
| Role | Email | Password |
|---|---|---|
| Admin / Pharmacist | admin@mednex.demo | Admin@12345 |
| Cashier | cashier@mednex.demo | Cashier@12345 |

Demo data: suppliers and customers start with "DEMO", batch numbers start with "DEMO-". The seed includes one expired batch, one near-expiry batch and one low-stock medicine for testing alerts later.

## Quick manual test
```bash
curl localhost:4000/api/health
TOKEN=$(curl -s -X POST localhost:4000/api/auth/login -H 'Content-Type: application/json' \
  -d '{"email":"admin@mednex.demo","password":"Admin@12345"}' | node -pe "JSON.parse(require('fs').readFileSync(0)).token")
curl -H "Authorization: Bearer $TOKEN" localhost:4000/api/medicines?q=para
curl -X POST localhost:4000/api/stock/manual -H "Authorization: Bearer $TOKEN" -H 'Content-Type: application/json' \
  -d '{"medicine_id":1,"batch_no":"TEST-1","expiry_date":"2028-12-31","quantity":10,"purchase_price":1,"mrp":2}'
# RBAC check: log in as the cashier and repeat the last call, expect 403
```

## Endpoints (all except login and health need `Authorization: Bearer <token>`)
| Method & path | Admin | Cashier |
|---|---|---|
| POST /api/auth/login, GET /api/auth/me | yes | yes |
| GET/POST /api/auth/users, PATCH /api/auth/users/:id/active | yes | no |
| GET /api/categories | yes | yes |
| POST/PUT/DELETE /api/categories | yes | no |
| GET /api/medicines (q, category_id, active, limit, offset), GET /api/medicines/:id | yes | yes (active only, no cost prices) |
| POST/PUT/DELETE /api/medicines (delete = deactivate) | yes | no |
| GET /api/batches (medicine_id, category_id, status, in_stock), GET /api/batches/:id | yes | yes (no cost prices) |
| PUT /api/batches/:id, POST /api/batches/:id/adjust, DELETE /api/batches/:id | yes | no |
| POST /api/stock/manual, GET /api/stock/transactions | yes | no |
| GET /api/suppliers(/:id) | yes | yes |
| POST/PUT/DELETE /api/suppliers | yes | no |
| GET /api/customers(/:id), POST /api/customers | yes | yes |
| PUT/DELETE /api/customers/:id | yes | no |

## Behaviour notes
- Passwords are hashed with bcryptjs. JWTs carry the user id and role; the database is re-checked on every request, so a disabled user is locked out immediately.
- Input is validated with zod (unknown fields are rejected). Database errors are mapped to 400/409 responses.
- Manual stock entry runs in a transaction. If the same medicine + batch number + expiry exists, the quantity is added and the prices are updated to the new values. Every movement is logged in `inventory_transactions`.
- Batch quantity changes go through `/adjust` so they are logged and cannot go negative. Deleting a batch is refused once it has sales, returns or invoice history.
- `db/migrations/001_inventory_tx_note.sql` adds a `note` column, so Phase 1's `schema.sql` is unchanged.
