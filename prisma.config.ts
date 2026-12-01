import "dotenv/config";
import { defineConfig } from "prisma/config";

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
  },
  datasource: {
    // Aquí no se valida: `prisma generate` corre sin base de datos.
    url: process.env.DATABASE_URL ?? "",
  },
});
