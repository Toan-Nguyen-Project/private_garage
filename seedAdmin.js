import db from "./src/db/db.js";
import { users } from "./src/db/schema.js";
import { eq } from "drizzle-orm";
import { hashPassword } from "./src/services/auth.js";

async function seedAdmin() {
  const username = "admin";
  const password = "123456";

  const existing = await db
    .select()
    .from(users)
    .where(eq(users.username, username));

  if (existing.length > 0) {
    console.log("Admin đã tồn tại");
    process.exit(0);
  }

  await db.insert(users).values({
    username,
    password_hash: hashPassword(password),
    fullName: "Quản trị viên",
    role: "admin",
  });

  console.log("Tạo admin thành công!");
  process.exit(0);
}

seedAdmin();
