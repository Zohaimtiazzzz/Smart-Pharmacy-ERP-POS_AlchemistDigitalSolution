const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const config = require('./config');
const { query } = require('./db');
const { authenticate } = require('./middleware/auth');
const { notFound, errorHandler } = require('./middleware/error');

const app = express();
app.disable('x-powered-by');
app.set('trust proxy', 1); // behind Render's proxy
app.use(helmet());
app.use(cors({
  origin(origin, cb) { // allow same-origin/no-origin tools (curl) and the configured browser origins
    if (!origin || config.clientOrigins.includes(origin)) return cb(null, true);
    return cb(new Error('Origin not allowed by CORS'));
  },
}));
app.use(express.json({ limit: '1mb' }));

app.get('/api/health', async (req, res) => {
  try { await query('SELECT 1'); res.json({ status: 'ok', database: 'up' }); }
  catch (_) { res.status(503).json({ status: 'degraded', database: 'down' }); }
});

app.use('/api/auth/login', rateLimit({ windowMs: 15 * 60 * 1000, limit: 20, standardHeaders: true, legacyHeaders: false,
  message: { error: 'Too many login attempts. Try again in 15 minutes.' } }));
app.use('/api/auth', require('./routes/auth'));            // login is public; other routes authenticate inside

app.use('/api/categories', authenticate, require('./routes/categories'));
app.use('/api/medicines', authenticate, require('./routes/medicines'));
app.use('/api/batches', authenticate, require('./routes/batches'));
app.use('/api/stock', authenticate, require('./routes/stock'));
app.use('/api/operations', authenticate, require('./routes/operations'));
app.use('/api/suppliers', authenticate, require('./routes/suppliers'));
app.use('/api/customers', authenticate, require('./routes/customers'));

app.use(notFound);
app.use(errorHandler);

module.exports = app;

