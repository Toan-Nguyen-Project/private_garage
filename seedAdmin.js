import db from "./src/db/db.js";
import { users } from "./src/db/schema.js";
import { hashPassword } from "./src/services/auth.js";

async function seedAdmin() {
  const username = "admin";
  const password = "123456";
  const fullName = "Quản trị viên";
  const role = "admin";

  const existing = await db
    .select()
    .from(users)
    .where((u) => u.username === username);

  if (existing.length > 0) {
    console.log("Admin đã tồn tại");
    process.exit(0);
  }

  await db.insert(users).values({
    username,
    password_hash: hashPassword(password),
    fullName,
    role,
  });

  console.log("Tạo admin thành công!");
  process.exit(0);
}

seedAdmin();
