import db from "./src/db/db.js";
import { repairTeamMembers, units, users, vehicles } from "./src/db/schema.js";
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

  const hashedPassword = await hashPassword(password);
  console.log(hashedPassword);
  await db.insert(users).values({
    username,
    passwordHash: hashedPassword,
    fullName: "Quản trị viên",
    role: "admin",
  });

  const unit = await db.insert(units).values({
    name: "Tiểu đoàn 1",
  });

  await db.insert(vehicles).values({
    licensePlate: "43A-1243",
    vehicleType: "Xe tải",
    unitId: unit.id,
  });

  await db.insert(repairTeamMembers).values({
    name: "Nguyễn Văn A",
    rank: "Thiếu tá",
    position: "Kỹ thuật dầu máy",
  });

  console.log("Tạo admin thành công!");
  process.exit(0);
}

seedAdmin();
