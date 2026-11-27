export function errorHandler(err, req, res, next) {
  const statusCode = err.statusCode ?? err.status ?? 500;
  if (statusCode >= 500) {
    console.error(err);
  }
  const message =
    statusCode >= 500 ? "Внутрішня помилка сервера" : err.message;
  res.status(statusCode).json({ error: { message } });
}