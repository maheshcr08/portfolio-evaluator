export function errorHandler(err, req, res, next) {
  const status = err.status || err.statusCode || 500;
  const message =
    err.message || (status === 404 ? "Not found" : "Something went wrong");
  res.status(status).json({ error: message });
}
