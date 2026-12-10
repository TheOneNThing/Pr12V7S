import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { Router } from "express";
import swaggerUi from "swagger-ui-express";
import { parse } from "yaml";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const specPath = path.resolve(__dirname, "./openapi.yaml");

const spec = parse(fs.readFileSync(specPath, "utf8"));
const router = Router();

router.get("/openapi.json", (_req, res) => {
  res.json(spec);
});

router.use("/docs", swaggerUi.serve, swaggerUi.setup(spec));

export default router;