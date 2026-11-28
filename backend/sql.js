const HttpError = require('./httpError');

// Builds "UPDATE t SET a=$1, b=$2 WHERE id=$n RETURNING *" from an already-validated object.
// Column names come from strict zod schemas, and are checked again here.
function buildUpdate(table, id, data) {
  const keys = Object.keys(data).filter((k) => data[k] !== undefined);
  if (keys.length === 0) throw new HttpError(400, 'No fields to update');
  keys.forEach((k) => { if (!/^[a-z_]+$/.test(k)) throw new HttpError(400, 'Invalid field'); });
  const sets = keys.map((k, i) => `${k} = $${i + 1}`).join(', ');
  const values = keys.map((k) => data[k]);
  values.push(id);
  return { text: `UPDATE ${table} SET ${sets} WHERE id = $${values.length} RETURNING *`, values };
}

module.exports = { buildUpdate };
