const { ZodError } = require('zod');
const HttpError = require('../utils/httpError');

const notFound = (req, res, next) => next(new HttpError(404, `Route not found: ${req.method} ${req.originalUrl}`));

function errorHandler(err, req, res, next) { // eslint-disable-line no-unused-vars
  if (err instanceof ZodError) {
    return res.status(400).json({
      error: 'Validation failed',
      details: err.issues.map((i) => ({ field: i.path.join('.'), message: i.message })),
    });
  }
  if (err instanceof HttpError) return res.status(err.status).json({ error: err.message, details: err.details });
  if (err.type === 'entity.parse.failed') return res.status(400).json({ error: 'Malformed JSON body' });

  // PostgreSQL error codes
  switch (err.code) {
    case '23505': return res.status(409).json({ error: 'A record with the same unique value already exists', detail: err.detail });
    case '23503': return res.status(409).json({ error: 'Related record not found, or this record is still in use', detail: err.detail });
    case '23514': return res.status(400).json({ error: 'A value violates a database rule', detail: err.detail });
    case '23502': return res.status(400).json({ error: 'A required value is missing' });
    case '22P02':
    case '22007':
    case '22008': return res.status(400).json({ error: 'A value has an invalid format' });
    default: break;
  }
  console.error(err);
  return res.status(500).json({ error: 'Internal server error' });
}

module.exports = { notFound, errorHandler };
