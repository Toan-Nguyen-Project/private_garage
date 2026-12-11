import { sql } from "drizzle-orm";
import db from "./src/db/db.js";
import { repairTeamMembers, units, vehicles } from "./src/db/schema.js";
import { DEFAULT_ADMIN, ensureDefaultAdmin } from "./src/services/auth.js";

async function seed() {
  const createdAdmin = await ensureDefaultAdmin();

  console.log(
    createdAdmin
      ? `Đã tạo tài khoản ${DEFAULT_ADMIN.username} / ${DEFAULT_ADMIN.password}`
      : "Đã có người dùng, bỏ qua tạo tài khoản quản trị",
  );

  const [{ count }] = await db.select({ count: sql`count(*)` }).from(units);

  if (Number(count) > 0) {
    console.log("Đã có dữ liệu đơn vị, bỏ qua tạo dữ liệu mẫu");
    return;
  }

  const [unit] = await db
    .insert(units)
    .values({ name: "Tiểu đoàn 1" })
    .returning();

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

  console.log("Đã tạo dữ liệu mẫu");
}

seed()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error(err);
    process.exit(1);
  });
