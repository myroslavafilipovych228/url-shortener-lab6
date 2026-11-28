export class ApiError extends Error {
  constructor(status, code, message) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

export const notFound = (code) =>
  new ApiError(404, 'LINK_NOT_FOUND', `Link "${code}" does not exist`);

export function notFoundHandler(req, _res, next) {
  next(new ApiError(404, 'LINK_NOT_FOUND', `Route ${req.method} ${req.path} does not exist`));
}

// Express розпізнає обробник помилок за чотирма аргументами
export function errorHandler(err, _req, res, _next) {
  let status = 500;
  let code = 'INTERNAL_ERROR';
  let message = 'Internal server error';

  if (err instanceof ApiError) {
    ({ status, code, message } = err);
  } else if (err.status >= 400 && err.status < 500) {
    // наприклад, зламаний JSON від express.json()
    status = err.status;
    code = 'BAD_REQUEST';
    message = 'Malformed request';
  } else {
    console.error(err);
  }
  res.status(status).json({ error: { code, message } });
}