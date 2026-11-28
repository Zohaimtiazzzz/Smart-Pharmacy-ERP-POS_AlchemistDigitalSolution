// Usage: validate({ body: schema, query: schema, params: schema }); parsed values land in req.valid.
module.exports = (schemas) => (req, res, next) => {
  try {
    req.valid = {};
    for (const part of ['params', 'query', 'body']) {
      if (schemas[part]) req.valid[part] = schemas[part].parse(req[part]);
    }
    next();
  } catch (err) {
    next(err);
  }
};
