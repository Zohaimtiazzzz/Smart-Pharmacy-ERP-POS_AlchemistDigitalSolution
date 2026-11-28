# MEDNEX Pharmacy Management System

AI-Powered Smart Pharmacy Management, Procurement & POS System.

## Technology Stack
- React 19
- Vite
- Node.js
- Express.js
- PostgreSQL
- JWT Authentication
- Recharts
- Lucide React
- Gemini API configuration for invoice scanning

## Architecture
MEDNEX uses a React frontend connected to an Express REST API.
The backend communicates with PostgreSQL for persistent data storage.
JWT authentication is used for protected API access.

## Database Schema

Core relational tables:
- roles
- users
- suppliers
- customers
- categories
- medicines
- medicine_batches
- inventory_transactions

Operations tables:
- pharmacy_sales
- pharmacy_sale_items
- pharmacy_purchases
- pharmacy_purchase_items
- pharmacy_returns

## Implemented Backend Modules
- Authentication
- Categories
- Medicines
- Batch and expiry management
- Stock management
- Suppliers
- Customers
- Operations routes

## Demo Login Credentials

Admin:
- Email: admin@mednex.demo
- Password: Admin@12345

Cashier:
- Email: cashier@mednex.demo
- Password: Cashier@12345

Change demo credentials before production use.

## Environment Configuration

Create backend/.env using backend/.env.example.

Required variables:
- PORT
- DATABASE_URL
- DB_SSL
- JWT_SECRET
- JWT_EXPIRES_IN
- BCRYPT_ROUNDS
- CLIENT_ORIGIN
- GEMINI_API_KEY

Never commit real API keys or database passwords.

## Local Setup

### Backend
cd backend
npm install
npm run migrate
npm run seed
npm run dev

Backend health:
http://localhost:4000/api/health

### Frontend
cd frontend
npm install
npm run dev

Frontend:
http://localhost:5173

## Build
cd frontend
npm run build

## Feature Verification
The frontend dashboard and navigation pages have been opened locally.
Backend health and PostgreSQL connectivity have been verified.

Individual workflows, including POS checkout, purchase processing,
returns, AI invoice scanning and production deployment, require
separate end-to-end verification.

## Deployment
Live deployment URL: Pending.

## Security
- JWT-based authentication
- Role-based access configuration
- Environment-based secrets
- PostgreSQL persistence
- Password hashing

## Developer
Zoha Imtiaz

## Repository
https://github.com/Zohaimtiazzzz/Smart-Pharmacy-ERP-POS_AlchemistDigitalSolution
