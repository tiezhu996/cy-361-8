import { DEFAULT_PORT } from "../common/app.constants";

export const envConfig = {
  port: Number(process.env.BACKEND_PORT ?? process.env.PORT ?? DEFAULT_PORT),
  dbHost: process.env.DB_HOST ?? "localhost",
  dbPort: Number(process.env.DB_PORT ?? 3306),
  dbName: process.env.DB_NAME ?? "app",
  dbUser: process.env.DB_USER ?? "app",
  dbPassword: process.env.DB_PASSWORD ?? "app_pwd",
  jwtSecret: process.env.JWT_SECRET ?? "change_me_to_a_long_random_string",
};
