export class AppError extends Error {
  constructor(statusCode, message, details) {
    super(message);
    this.name = "AppError";
    this.statusCode = statusCode;
    this.details = details;
  }

  static badRequest(message, details) {
    return new AppError(400, message, details);
  }

  static unauthorized(message = "Необхідна автентифікація") {
    return new AppError(401, message);
  }

  static forbidden(message = "Недостатньо прав для цієї дії") {
    return new AppError(403, message);
  }

  static notFound(message = "Ресурс не знайдено") {
    return new AppError(404, message);
  }

  static conflict(message = "Конфлікт даних") {
    return new AppError(409, message);
  }
}