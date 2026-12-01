const mongoUri = process.env.MONGODB_URI;
if (!mongoUri) {
  throw new Error("Не задано MONGODB_URI");
}

export const config = {
  port: Number(process.env.PORT) || 3000,
  mongoUri,
};