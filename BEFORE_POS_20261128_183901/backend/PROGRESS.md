# File checklist  (☑ = written and tested, ◐ = written, NOT yet run/tested, ☐ = todo)
Only a Node syntax check (`node --check`) has been done on Phase 2 files. Nothing has run against PostgreSQL yet.

## Phase 1
- ◐ backend/db/schema.sql   - ◐ README.md (architecture, ERD)   - ◐ PROGRESS.md

## Phase 2 Backend core
- ◐ backend/package.json, .env.example, ../.gitignore
- ◐ src/config.js, src/db.js (pool + transactions)
- ◐ src/middleware/auth.js (JWT, role guard), validate.js, error.js
- ◐ src/routes/auth.js (login, me, admin user management, bcrypt hashing)
- ◐ src/routes/categories.js   - ◐ src/routes/medicines.js
- ◐ src/routes/batches.js (list, edit, logged adjust, guarded delete)
- ◐ src/routes/stock.js (manual stock entry, movement history)
- ◐ src/routes/suppliers.js, customers.js (via src/utils/crud.js)
- ◐ src/app.js, src/server.js
- ◐ db/migrations/001_inventory_tx_note.sql, scripts/migrate.js, scripts/seed.js (demo accounts + DEMO data)
- ◐ backend/README.md (install, run, endpoints, manual tests)
- ☐ Run migrate + seed, then the manual tests in backend/README.md (you, on your machine)

## Phase 3 Core logic
- ☐ POS + FEFO + receipt data   - ☐ purchase orders   - ☐ Gemini extract + confirm + reconciliation
- ☐ customer returns   - ☐ supplier returns/debit notes   - ☐ alerts + settings   - ☐ dashboard and reports queries
## Phase 4 Frontend (16 pages), Recharts, print CSS
## Phase 5 Sample invoice image, README setup, Vercel/Render deploy, end-to-end test
