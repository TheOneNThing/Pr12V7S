import { AppError } from "../utils/AppError.js";

export function validate(schemas = {}) {
  return (req, _res, next) => {
    const parts = ["params", "query", "body"];
    const validated = {};
    const details = [];

    for (const part of parts) {
      const schema = schemas[part];
      if (!schema) continue;

      const result = schema.safeParse(req[part] ?? {});
      if (result.success) {
        validated[part] = result.data;
      } else {
        for (const issue of result.error.issues) {
          const field = issue.path.join(".");
          details.push({
            field: field || part,
            message: issue.message,
          });
        }
      }
    }

    if (details.length > 0) {
      return next(AppError.badRequest("Помилка валідації даних", details));
    }

    req.validated = validated;
    return next();
  };
}