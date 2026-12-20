const AppError = require('../utils/AppError');

function required(body, fields) {
  for (const f of fields) {
    if (body[f] === undefined || body[f] === null || body[f] === '') {
      throw new AppError(`${f} is required`, 400);
    }
  }
}

function isId(value) {
  return Number.isInteger(Number(value)) && Number(value) > 0;
}

// Reusable request-body validators as middleware factories.
const validate = {
  register(req, res, next) {
    try {
      required(req.body, ['name', 'email', 'password']);
      next();
    } catch (err) {
      next(err);
    }
  },
  login(req, res, next) {
    try {
      required(req.body, ['email', 'password']);
      next();
    } catch (err) {
      next(err);
    }
  },
  ids(...names) {
    return (req, res, next) => {
      for (const n of names) {
        const v = req.params[n] ?? req.body[n] ?? req.query[n];
        if (!isId(v)) {
          return next(new AppError(`Invalid id for ${n}`, 400));
        }
      }
      next();
    };
  },
  objectOf(names) {
    return (req, res, next) => {
      try {
        required(req.body, names);
        next();
      } catch (err) {
        next(err);
      }
    };
  },
};

module.exports = { validate, required, isId };