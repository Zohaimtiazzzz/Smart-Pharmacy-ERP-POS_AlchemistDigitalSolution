CREATE TABLE IF NOT EXISTS pharmacy_sales (
 id SERIAL PRIMARY KEY,
 customer_id INTEGER REFERENCES customers(id),
 user_id INTEGER REFERENCES users(id),
 total NUMERIC(12,2) NOT NULL DEFAULT 0,
 created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE TABLE IF NOT EXISTS pharmacy_sale_items (
 id SERIAL PRIMARY KEY,
 sale_id INTEGER NOT NULL REFERENCES pharmacy_sales(id),
 medicine_id INTEGER NOT NULL REFERENCES medicines(id),
 batch_id INTEGER NOT NULL REFERENCES medicine_batches(id),
 quantity INTEGER NOT NULL CHECK(quantity > 0),
 unit_price NUMERIC(12,2) NOT NULL,
 returned_quantity INTEGER NOT NULL DEFAULT 0
);
CREATE TABLE IF NOT EXISTS pharmacy_purchases (
 id SERIAL PRIMARY KEY,
 supplier_id INTEGER REFERENCES suppliers(id),
 user_id INTEGER REFERENCES users(id),
 total NUMERIC(12,2) NOT NULL DEFAULT 0,
 created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE TABLE IF NOT EXISTS pharmacy_purchase_items (
 id SERIAL PRIMARY KEY,
 purchase_id INTEGER NOT NULL REFERENCES pharmacy_purchases(id),
 medicine_id INTEGER NOT NULL REFERENCES medicines(id),
 batch_id INTEGER NOT NULL REFERENCES medicine_batches(id),
 quantity INTEGER NOT NULL CHECK(quantity > 0),
 purchase_price NUMERIC(12,2) NOT NULL
);
CREATE TABLE IF NOT EXISTS pharmacy_returns (
 id SERIAL PRIMARY KEY,
 return_type VARCHAR(20) NOT NULL CHECK(return_type IN ('CUSTOMER','SUPPLIER')),
 sale_item_id INTEGER REFERENCES pharmacy_sale_items(id),
 batch_id INTEGER NOT NULL REFERENCES medicine_batches(id),
 quantity INTEGER NOT NULL CHECK(quantity > 0),
 user_id INTEGER REFERENCES users(id),
 created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_pharmacy_sales_date ON pharmacy_sales(created_at);
CREATE INDEX IF NOT EXISTS idx_pharmacy_purchases_date ON pharmacy_purchases(created_at);
