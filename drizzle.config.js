// drizzle.config.js
import { defineConfig } from "drizzle-kit";

export default defineConfig({
  schema: "./src/db/schema.js",
  out: "./drizzle", // nơi Drizzle-kit lưu file migration
  dialect: "sqlite",
  dbCredentials: {
    url: "./data/app.db", // trỏ đến file DB bạn tạo ở bước 3
  },
});
