import { z } from "zod";

const envSchema = z
  .object({
    NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
    PORT: z.coerce.number().int().min(1).max(65535).default(3000),
    MONGODB_URI: z
      .string()
      .min(1, "Змінну не задано")
      .refine(
        (v) => v.startsWith("mongodb://") || v.startsWith("mongodb+srv://"),
        "Має починатися з mongodb:// або mongodb+srv://"
      ),
    JWT_SECRET: z.string().min(32, "Має містити щонайменше 32 символи"),
    JWT_EXPIRES_IN: z.string().min(1).default("1h"),
    BCRYPT_ROUNDS: z.coerce.number().int().min(4).max(15).default(10),
    CORS_ORIGIN: z.string().default(""),
    LOG_LEVEL: z.enum(["debug", "info", "warn", "error"]).default("info"),
    MAX_TICKETS_PER_USER: z.coerce.number().int().min(1).max(100).default(10),
  })
  .superRefine((data, ctx) => {
    if (data.NODE_ENV === "production") {
      if (data.BCRYPT_ROUNDS < 10) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["BCRYPT_ROUNDS"],
          message: "У production має бути не менше 10",
        });
      }
      const origins = data.CORS_ORIGIN.split(",")
        .map((s) => s.trim())
        .filter(Boolean);
      if (origins.includes("*")) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["CORS_ORIGIN"],
          message: "У production не може містити '*'",
        });
      }
    }
  });

const parsed = envSchema.safeParse(process.env);
if (!parsed.success) {
  for (const issue of parsed.error.issues) {
    const key = issue.path.join(".") || "env";
    console.error(`✖ ${key}: ${issue.message}`);
  }
  process.exit(1);
}

const raw = parsed.data;

export const config = {
  nodeEnv: raw.NODE_ENV,
  isProduction: raw.NODE_ENV === "production",
  port: raw.PORT,
  mongoUri: raw.MONGODB_URI,
  jwtSecret: raw.JWT_SECRET,
  jwtExpiresIn: raw.JWT_EXPIRES_IN,
  bcryptRounds: raw.BCRYPT_ROUNDS,
  corsOrigins: raw.CORS_ORIGIN.split(",")
    .map((s) => s.trim())
    .filter(Boolean),
  logLevel: raw.LOG_LEVEL,
  maxTicketsPerUser: raw.MAX_TICKETS_PER_USER,
};