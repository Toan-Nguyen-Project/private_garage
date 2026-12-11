import fs from "node:fs";
import path from "node:path";
import { sql } from "drizzle-orm";
import db, { resolvePaths } from "./src/db/db.js";
import {
  units,
  vehicles,
  repairOrders,
  repairTeamMembers,
  repairTeamAssignments,
  repairMaterials,
} from "./src/db/schema.js";
import { ensureDefaultAdmin } from "./src/services/auth.js";

const DAY = 86400000;
const NOW = new Date();

let seed = 20261211;
const rand = () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
const randInt = (min, max) => min + Math.floor(rand() * (max - min + 1));
const pick = (list) => list[Math.floor(rand() * list.length)];

const atTime = (date, hour, minute) => {
  const d = new Date(date);
  d.setHours(hour, minute, 0, 0);
  return d;
};

const toPrevWorkday = (date) => {
  const d = new Date(date);
  while (d.getDay() === 0 || d.getDay() === 6) d.setDate(d.getDate() - 1);
  return d;
};

const subWorkdays = (date, days) => {
  const d = new Date(date);
  let left = days;
  while (left > 0) {
    d.setDate(d.getDate() - 1);
    if (d.getDay() !== 0 && d.getDay() !== 6) left--;
  }
  return d;
};

const morning = (date) => atTime(date, randInt(7, 10), pick([0, 10, 15, 20, 30, 40, 45, 50]));
const afternoon = (date) => atTime(date, randInt(14, 16), pick([0, 10, 15, 20, 30, 40, 45]));

const UNITS = [
  {
    name: "Tiểu đoàn 1",
    drivers: ["Trung sĩ Nguyễn Văn Định", "Hạ sĩ Trần Văn Khoa", "Thượng sĩ Lê Văn Phong"],
    officer: "Trung úy Phạm Văn Quyết",
    vehicles: [
      ["KC-21-15", "Xe tải Ural-4320"],
      ["KC-21-36", "Xe tải ZIL-131"],
      ["KC-21-48", "Xe chỉ huy UAZ-469"],
      ["KC-21-72", "Xe tải Kamaz-43118"],
    ],
  },
  {
    name: "Tiểu đoàn 2",
    drivers: ["Trung sĩ Hồ Văn Toàn", "Hạ sĩ Đinh Công Lực", "Thượng sĩ Vũ Văn Thành"],
    officer: "Thượng úy Nguyễn Hữu Tâm",
    vehicles: [
      ["KC-22-04", "Xe tải Ural-4320"],
      ["KC-22-19", "Xe tải ZIL-131"],
      ["KC-22-33", "Xe chỉ huy UAZ-469"],
      ["KC-22-57", "Xe tải Hino FG8JP"],
    ],
  },
  {
    name: "Tiểu đoàn 3",
    drivers: ["Trung sĩ Lý Văn Hòa", "Hạ sĩ Cao Văn Tiến", "Thượng sĩ Dương Văn Hậu"],
    officer: "Trung úy Trương Công Danh",
    vehicles: [
      ["KC-23-08", "Xe tải Kamaz-43118"],
      ["KC-23-26", "Xe tải ZIL-131"],
      ["KC-23-41", "Xe chỉ huy Toyota Land Cruiser"],
      ["KC-23-65", "Xe tải Ural-4320"],
    ],
  },
  {
    name: "Đại đội Vận tải 16",
    drivers: ["Thượng sĩ Nguyễn Văn Lực", "Trung sĩ Phan Văn Hiếu", "Hạ sĩ Tạ Văn Nghĩa", "Trung sĩ Lâm Văn Đức"],
    officer: "Thượng úy Đoàn Văn Kiên",
    vehicles: [
      ["KC-16-02", "Xe tải Kamaz-43118"],
      ["KC-16-11", "Xe ben Kamaz-65115"],
      ["KC-16-25", "Xe tải Hino FG8JP"],
      ["KC-16-38", "Xe téc nước Hyundai HD210"],
      ["KC-16-47", "Xe tải Isuzu NQR75"],
      ["KC-16-59", "Xe tải Thaco Ollin 720"],
    ],
  },
  {
    name: "Đại đội Thông tin 18",
    drivers: ["Trung sĩ Mai Văn Lộc", "Hạ sĩ Kiều Văn Thái"],
    officer: "Trung úy Lưu Quang Huy",
    vehicles: [
      ["KC-18-07", "Xe thông tin UAZ-469"],
      ["KC-18-23", "Xe bán tải Ford Ranger"],
      ["KC-18-34", "Xe thông tin Isuzu NQR75"],
    ],
  },
  {
    name: "Đại đội Công binh 20",
    drivers: ["Thượng sĩ Châu Văn Mạnh", "Trung sĩ Quách Văn Bình"],
    officer: "Thượng úy Tô Văn Cường",
    vehicles: [
      ["KC-20-05", "Xe ben Kamaz-65115"],
      ["KC-20-18", "Xe cẩu ZIL-131"],
      ["KC-20-29", "Xe tải Hyundai HD210"],
    ],
  },
  {
    name: "Ban Hậu cần – Kỹ thuật",
    drivers: ["Thượng sĩ Văn Đình Thắng", "Trung sĩ Hà Văn Trung", "Hạ sĩ Lại Văn Quân"],
    officer: "Đại úy Nguyễn Văn Thuận",
    vehicles: [
      ["KC-30-02", "Xe khách Thaco 29 chỗ"],
      ["KC-30-14", "Xe cứu thương Ford Transit"],
      ["KC-30-27", "Xe chỉ huy Toyota Fortuner"],
      ["KC-30-31", "Xe tải Isuzu NQR75"],
      ["KC-30-45", "Xe chỉ huy Mitsubishi Pajero"],
    ],
  },
];

const vehicleClass = (type) => {
  if (/Ural|Kamaz|ZIL|Hino|HD210/.test(type)) return "heavy";
  if (/Isuzu|Ollin|Thaco 29|Transit/.test(type)) return "medium";
  return "light";
};

const MEMBERS = [
  { key: "hung", name: "Nguyễn Văn Hùng", rank: "Thiếu tá QNCN", position: "Tổ trưởng tổ động cơ" },
  { key: "tuan", name: "Trần Quốc Tuấn", rank: "Đại úy QNCN", position: "Thợ động cơ" },
  { key: "thang", name: "Lê Đức Thắng", rank: "Thượng úy QNCN", position: "Thợ động cơ" },
  { key: "chau", name: "Phạm Minh Châu", rank: "Đại úy QNCN", position: "Tổ trưởng tổ gầm" },
  { key: "loi", name: "Hoàng Văn Lợi", rank: "Thượng sĩ", position: "Thợ gầm, phanh" },
  { key: "son", name: "Võ Thanh Sơn", rank: "Trung úy QNCN", position: "Thợ gầm, hộp số" },
  { key: "hai", name: "Đặng Ngọc Hải", rank: "Thiếu tá QNCN", position: "Tổ trưởng tổ điện" },
  { key: "khanh", name: "Bùi Văn Khánh", rank: "Thượng úy QNCN", position: "Thợ điện ô tô" },
  { key: "vinh", name: "Đỗ Quang Vinh", rank: "Trung sĩ", position: "Thợ điện, điều hòa" },
  { key: "tai", name: "Ngô Văn Tài", rank: "Đại úy QNCN", position: "Thợ gò hàn" },
  { key: "phat", name: "Huỳnh Tấn Phát", rank: "Thượng sĩ", position: "Thợ sơn" },
  { key: "lam", name: "Phan Văn Lâm", rank: "Trung sĩ", position: "Thợ lốp, cân chỉnh" },
];

const TEAMS = {
  engine: { leaders: ["hung", "tuan"], members: ["thang", "tuan", "hung"] },
  chassis: { leaders: ["chau", "son"], members: ["loi", "son", "lam"] },
  electric: { leaders: ["hai", "khanh"], members: ["khanh", "vinh"] },
  body: { leaders: ["tai"], members: ["phat", "loi"] },
  tire: { leaders: ["chau", "lam"], members: ["lam", "loi"] },
  service: { leaders: ["tuan", "thang", "chau"], members: ["loi", "lam", "thang", "vinh"] },
};

const RECEIVERS = ["Thượng úy QNCN Lê Văn Nam", "Đại úy QNCN Nguyễn Thị Hạnh"];
const COMMANDERS = ["Thiếu tá Trịnh Văn Bình", "Đại úy Mai Xuân Trường"];

const oil = { heavy: 24, medium: 12, light: 7 };

const SCENARIOS = {
  fuel: {
    reason: "repair",
    team: "engine",
    days: [2, 4],
    condition: "Động cơ khó khởi động vào buổi sáng, xả khói đen, công suất yếu khi chở nặng.",
    works: ["Kiểm tra, cân chỉnh bơm cao áp và vòi phun", "Vệ sinh vòi phun, thay lọc nhiên liệu"],
    materials: () => [
      ["Lọc nhiên liệu thô", 1, "cái"],
      ["Lọc nhiên liệu tinh", 1, "cái"],
      ["Gioăng đệm vòi phun", 6, "cái"],
    ],
    final: "Động cơ khởi động tốt, hết khói đen, chạy thử 10 km đạt yêu cầu.",
  },
  cooling: {
    reason: "repair",
    team: "engine",
    days: [2, 4],
    condition: "Nhiệt độ nước làm mát tăng cao khi chạy đường dài, rò rỉ nước ở két làm mát.",
    works: ["Tháo, súc rửa két nước, thay bơm nước", "Thay ống nước, kiểm tra van hằng nhiệt"],
    materials: (c) => [
      ["Bơm nước làm mát", 1, "cái"],
      ["Van hằng nhiệt", 1, "cái"],
      ["Ống cao su nước làm mát", 2, "cái"],
      ["Nước làm mát", c === "light" ? 8 : 20, "lít"],
    ],
    final: "Hệ thống làm mát kín, nhiệt độ ổn định 85–90°C khi chạy thử.",
  },
  clutch: {
    reason: "repair",
    team: "chassis",
    days: [4, 6],
    condition: "Ly hợp trượt, khó vào số, có tiếng kêu khi nhả bàn đạp ly hợp.",
    works: ["Tháo hộp số, thay bộ ly hợp", "Thay vòng bi tê, điều chỉnh hành trình bàn đạp"],
    materials: (c) => [
      ["Đĩa ly hợp", 1, "cái"],
      ["Mâm ép ly hợp", 1, "cái"],
      ["Vòng bi tê ly hợp", 1, "cái"],
      ["Dầu hộp số 80W-90", c === "light" ? 3 : 10, "lít"],
    ],
    final: "Ly hợp làm việc êm, vào số nhẹ, hết tiếng kêu.",
    waitingFor: "đĩa ly hợp, mâm ép",
  },
  brake: {
    reason: "repair",
    team: "chassis",
    days: [1, 3],
    condition: "Phanh kém hiệu quả, bàn đạp phanh sâu, xe lệch về bên trái khi phanh.",
    works: ["Thay má phanh, láng tang trống phanh", "Kiểm tra, xả khí hệ thống phanh"],
    materials: (c) => [
      ["Bộ má phanh", 2, "bộ"],
      ["Cúp pen phanh", 4, "cái"],
      ["Dầu phanh DOT 4", c === "light" ? 1 : 2, "lít"],
    ],
    final: "Phanh ăn đều, không lệch, thử phanh trên đường đạt yêu cầu.",
  },
  charging: {
    reason: "repair",
    team: "electric",
    days: [1, 2],
    condition: "Ắc quy nhanh hết điện, đèn báo nạp sáng khi xe đang chạy.",
    works: ["Kiểm tra hệ thống điện, sửa máy phát", "Thay ắc quy, kiểm tra dây dẫn nạp"],
    materials: (c) => [
      ["Ắc quy khô 12V", c === "light" ? 1 : 2, "bình"],
      ["Bộ chổi than máy phát", 1, "bộ"],
      ["Tiết chế máy phát", 1, "cái"],
    ],
    final: "Máy phát nạp ổn định, điện áp đạt chuẩn, đèn báo nạp đã tắt.",
  },
  spring: {
    reason: "repair",
    team: "chassis",
    days: [2, 4],
    classes: ["heavy", "medium"],
    condition: "Gãy 2 lá nhíp sau, xe bị xệ về bên phải.",
    works: ["Tháo, thay lá nhíp và bạc nhíp", "Siết lại bu lông quang nhíp, kiểm tra cân bằng"],
    materials: () => [
      ["Lá nhíp sau", 2, "lá"],
      ["Bạc nhíp", 4, "cái"],
      ["Bu lông quang nhíp", 4, "cái"],
    ],
    final: "Nhíp làm việc tốt, xe cân bằng khi có tải.",
    waitingFor: "lá nhíp sau",
  },
  steering: {
    reason: "repair",
    team: "chassis",
    days: [1, 3],
    condition: "Tay lái nặng, vô lăng rơ, có tiếng kêu ở rô tuyn khi đánh lái.",
    works: ["Thay rô tuyn lái, kiểm tra trợ lực lái", "Cân chỉnh độ chụm bánh trước"],
    materials: () => [
      ["Rô tuyn lái ngoài", 2, "cái"],
      ["Dầu trợ lực lái", 2, "lít"],
    ],
    final: "Tay lái nhẹ, hết rơ, độ chụm đạt tiêu chuẩn.",
  },
  oilLeak: {
    reason: "repair",
    team: "chassis",
    days: [2, 3],
    condition: "Rò rỉ dầu ở hộp số và cầu sau, có vết dầu dưới gầm xe.",
    works: ["Thay phớt đầu trục cầu sau, phớt đuôi hộp số", "Bổ sung dầu cầu, dầu hộp số"],
    materials: (c) => [
      ["Phớt chắn dầu cầu sau", 2, "cái"],
      ["Phớt đuôi hộp số", 1, "cái"],
      ["Dầu cầu 85W-140", c === "light" ? 3 : 8, "lít"],
    ],
    final: "Hết rò rỉ dầu, mức dầu hộp số và cầu đạt chuẩn.",
  },
  tire: {
    reason: "repair",
    team: "tire",
    days: [1, 2],
    condition: "Lốp trước mòn không đều, một lốp sau bị phồng hông.",
    works: ["Thay lốp, đảo lốp", "Cân chỉnh độ chụm, cân bằng động bánh xe"],
    materials: (c) => [
      [c === "light" ? "Lốp 265/70R16" : c === "medium" ? "Lốp 7.50R16" : "Lốp 12.00R20", 2, "cái"],
      ["Van lốp", 2, "cái"],
    ],
    final: "Đã thay lốp, áp suất đạt chuẩn, xe chạy không rung lái.",
  },
  body: {
    reason: "repair",
    team: "body",
    days: [4, 7],
    classes: ["heavy", "medium"],
    condition: "Thùng xe bị móp, sàn thùng mục thủng sau thời gian dài sử dụng.",
    works: ["Cắt, hàn thay tôn sàn thùng, gò nắn thành thùng", "Sơn chống gỉ, sơn hoàn thiện thùng xe"],
    materials: () => [
      ["Thép tấm 3 ly", 2, "tấm"],
      ["Que hàn", 5, "kg"],
      ["Sơn chống gỉ", 4, "lít"],
      ["Sơn màu xanh quân sự", 6, "lít"],
    ],
    final: "Thùng xe chắc chắn, đã sơn hoàn thiện.",
  },
  lighting: {
    reason: "repair",
    team: "electric",
    days: [1, 1],
    condition: "Đèn pha bên trái không sáng, còi và đèn xi nhan chập chờn.",
    works: ["Kiểm tra, thay bóng đèn và rơ le", "Đi lại dây điện chiếu sáng, tín hiệu"],
    materials: () => [
      ["Bóng đèn pha H4", 2, "cái"],
      ["Rơ le đèn", 2, "cái"],
      ["Cầu chì", 5, "cái"],
    ],
    final: "Hệ thống chiếu sáng, tín hiệu hoạt động bình thường.",
  },
  starter: {
    reason: "repair",
    team: "electric",
    days: [1, 2],
    condition: "Đề không nổ, máy khởi động kêu tạch tạch.",
    works: ["Tháo, sửa máy khởi động, thay chổi than và bánh răng khởi động", "Kiểm tra cọc ắc quy, dây mát"],
    materials: () => [
      ["Bánh răng khởi động (bendix)", 1, "cái"],
      ["Chổi than máy khởi động", 1, "bộ"],
    ],
    final: "Khởi động nhẹ, ổn định qua nhiều lần thử.",
  },
  overhaul: {
    reason: "repair",
    team: "engine",
    days: [8, 12],
    condition: "Động cơ có tiếng gõ, hao dầu nhớt nhiều, áp suất dầu thấp.",
    works: [
      "Đại tu động cơ: thay piston, xéc măng, bạc biên, bạc trục",
      "Mài xu páp, lắp ráp, chạy rà động cơ",
    ],
    materials: (c) => [
      ["Bộ piston – xéc măng", 1, "bộ"],
      ["Bộ bạc biên, bạc trục", 1, "bộ"],
      ["Bộ gioăng đại tu động cơ", 1, "bộ"],
      ["Dầu động cơ 15W-40", oil[c], "lít"],
      ["Lọc dầu động cơ", 1, "cái"],
    ],
    final: "Động cơ nổ êm, áp suất dầu đạt chuẩn, đã chạy rà 50 km.",
    waitingFor: "bộ piston – xéc măng",
  },
  service1: {
    reason: "maintenance",
    team: "service",
    days: [1, 1],
    condition: (km) => `Xe đến hạn bảo dưỡng cấp 1, đồng hồ ${km} km. Xe hoạt động bình thường.`,
    works: ["Thay dầu động cơ, lọc dầu, vệ sinh lọc gió", "Bơm mỡ các khớp, kiểm tra phanh, lốp"],
    materials: (c) => [
      ["Dầu động cơ 15W-40", oil[c], "lít"],
      ["Lọc dầu động cơ", 1, "cái"],
      ["Mỡ bôi trơn", c === "light" ? 1 : 2, "kg"],
    ],
    final: "Đã bảo dưỡng cấp 1 đủ hạng mục, xe hoạt động tốt.",
  },
  service2: {
    reason: "maintenance",
    team: "service",
    days: [2, 3],
    condition: (km) => `Xe đến hạn bảo dưỡng cấp 2, đồng hồ ${km} km.`,
    works: [
      "Thay dầu động cơ, dầu hộp số, dầu cầu và các loại lọc",
      "Kiểm tra, điều chỉnh ly hợp, phanh, hệ thống lái; bơm mỡ",
    ],
    materials: (c) => [
      ["Dầu động cơ 15W-40", oil[c], "lít"],
      ["Dầu hộp số 80W-90", c === "light" ? 3 : 8, "lít"],
      ["Dầu cầu 85W-140", c === "light" ? 3 : 8, "lít"],
      ["Lọc dầu động cơ", 1, "cái"],
      ["Lọc nhiên liệu tinh", 1, "cái"],
      ["Lọc gió động cơ", 1, "cái"],
      ["Mỡ bôi trơn", c === "light" ? 1 : 2, "kg"],
    ],
    final: "Đã bảo dưỡng cấp 2 đủ hạng mục, chạy thử đạt yêu cầu.",
  },
  storm: {
    reason: "maintenance",
    team: "service",
    days: [1, 2],
    condition: "Bảo dưỡng kỹ thuật chuẩn bị nhiệm vụ phòng chống lụt bão.",
    works: ["Kiểm tra tổng thể, thay dầu, lọc, bổ sung nước làm mát", "Kiểm tra gạt mưa, đèn, còi, tời kéo"],
    materials: (c) => [
      ["Dầu động cơ 15W-40", oil[c], "lít"],
      ["Lọc dầu động cơ", 1, "cái"],
      ["Nước làm mát", c === "light" ? 4 : 10, "lít"],
      ["Lưỡi gạt mưa", 2, "cái"],
    ],
    final: "Xe đảm bảo kỹ thuật, sẵn sàng làm nhiệm vụ.",
  },
};

const PAST_POOL = [
  "service1", "service1", "service1", "service2", "service2", "service2", "storm", "storm", "fuel", "cooling", "clutch", "brake", "brake",
  "charging", "spring", "steering", "oilLeak", "tire", "tire", "body", "lighting", "starter", "overhaul",
];

const CURRENT = [
  { plate: "KC-22-04", scenario: "overhaul", status: "repairing", daysAgo: 7 },
  { plate: "KC-16-11", scenario: "clutch", status: "waiting_parts", daysAgo: 5 },
  { plate: "KC-20-05", scenario: "spring", status: "waiting_parts", daysAgo: 4 },
  { plate: "KC-21-36", scenario: "body", status: "repairing", daysAgo: 3 },
  { plate: "KC-30-14", scenario: "cooling", status: "repairing", daysAgo: 2 },
  { plate: "KC-23-41", scenario: "brake", status: "repairing", daysAgo: 1 },
  { plate: "KC-16-25", scenario: "service2", status: "maintenancing", daysAgo: 1 },
  { plate: "KC-18-23", scenario: "service1", status: "maintenancing", daysAgo: 0 },
  { plate: "KC-21-72", scenario: "starter", status: "completed", daysAgo: 2 },
  { plate: "KC-30-27", scenario: "service1", status: "completed", daysAgo: 3 },
  { plate: "KC-23-08", scenario: "fuel", status: "pending", daysAgo: 1 },
  { plate: "KC-18-07", scenario: "lighting", status: "pending", daysAgo: 0 },
];

function backupCurrentDatabase() {
  const { dbPath } = resolvePaths();
  const dir = path.join(path.dirname(dbPath), "backups");
  fs.mkdirSync(dir, { recursive: true });
  const stamp = NOW.toISOString().replace(/[:.]/g, "-");
  const target = path.join(dir, `truoc-du-lieu-mau-${stamp}.db`);
  return db.$client.backup(target).then(() => target);
}

function clearDomainData() {
  const sqlite = db.$client;
  sqlite.transaction(() => {
    for (const table of [
      "repair_materials",
      "repair_team_assignments",
      "repair_orders",
      "repair_team_members",
      "vehicles",
      "units",
    ]) {
      sqlite.prepare(`DELETE FROM ${table}`).run();
      sqlite.prepare("DELETE FROM sqlite_sequence WHERE name = ?").run(table);
    }
  })();
}

function chooseScenario(cls, date) {
  const stormSeason = date.getMonth() >= 8 && date.getMonth() <= 10;
  for (;;) {
    const key = pick(PAST_POOL);
    const scenario = SCENARIOS[key];
    if (key === "storm" && !stormSeason) continue;
    if (!scenario.classes || scenario.classes.includes(cls)) return key;
  }
}

function buildTeam(teamKey) {
  const team = TEAMS[teamKey];
  const leader = pick(team.leaders);
  const helpers = team.members.filter((m) => m !== leader);
  const count = Math.min(helpers.length, randInt(1, 2));
  const chosen = [];
  while (chosen.length < count) {
    const m = pick(helpers);
    if (!chosen.includes(m)) chosen.push(m);
  }
  return [leader, ...chosen];
}

function conditionText(scenario) {
  if (typeof scenario.condition === "function") {
    return scenario.condition((randInt(8, 95) * 1000).toLocaleString("vi-VN"));
  }
  return scenario.condition;
}

function spreadTimes(start, end, count) {
  const span = Math.max(end.getTime() - start.getTime(), 3600000);
  return Array.from({ length: count }, (_, i) =>
    new Date(start.getTime() + Math.round((span * (i + 1)) / (count + 1))),
  );
}

async function run() {
  const reset = process.argv.includes("--reset");

  await ensureDefaultAdmin();

  const [{ count }] = await db.select({ count: sql`count(*)` }).from(units);
  if (Number(count) > 0 && !reset) {
    console.log("Cơ sở dữ liệu đã có dữ liệu. Chạy lại với --reset để thay bằng dữ liệu mẫu.");
    return;
  }

  if (Number(count) > 0) {
    const backupPath = await backupCurrentDatabase();
    console.log(`Đã sao lưu dữ liệu cũ: ${backupPath}`);
    clearDomainData();
  }

  const setupDate = atTime(new Date(NOW.getTime() - 130 * DAY), 8, 0);

  const memberIds = {};
  for (const m of MEMBERS) {
    const [row] = await db
      .insert(repairTeamMembers)
      .values({ name: m.name, rank: m.rank, position: m.position })
      .returning();
    memberIds[m.key] = row.id;
  }

  const vehicleRows = [];
  for (const [i, u] of UNITS.entries()) {
    const createdAt = new Date(setupDate.getTime() + i * 600000);
    const [unitRow] = await db.insert(units).values({ name: u.name, createdAt }).returning();
    for (const [j, [plate, type]] of u.vehicles.entries()) {
      const [v] = await db
        .insert(vehicles)
        .values({
          licensePlate: plate,
          vehicleType: type,
          unitId: unitRow.id,
          createdAt: new Date(createdAt.getTime() + (j + 1) * 120000),
        })
        .returning();
      vehicleRows.push({ ...v, unit: u, cls: vehicleClass(type) });
    }
  }

  const orders = [];

  const currentByPlate = Object.fromEntries(CURRENT.map((c) => [c.plate, c]));
  const today = new Date(NOW);
  const pastLimit = atTime(new Date(NOW.getTime() - 1 * DAY), 17, 0);

  const earliest = new Date(NOW.getTime() - 118 * DAY);

  for (const v of vehicleRows) {
    const current = currentByPlate[v.licensePlate];
    let cursor = current
      ? new Date(NOW.getTime() - (current.daysAgo + randInt(12, 30)) * DAY)
      : new Date(NOW.getTime() - randInt(1, 40) * DAY);

    for (let n = 0; n < 3; n++) {
      if (n > 0 && rand() < 0.3) break;
      const exitDay = toPrevWorkday(cursor);
      const key = chooseScenario(v.cls, exitDay);
      const scenario = SCENARIOS[key];
      const startDay = subWorkdays(exitDay, randInt(...scenario.days));
      if (startDay < earliest) break;
      const start = morning(startDay);
      const exit = afternoon(exitDay);
      if (exit > pastLimit) break;
      orders.push({ v, key, status: "returned", start, exit });
      cursor = new Date(start.getTime() - randInt(22, 50) * DAY);
    }
  }

  for (const c of CURRENT) {
    const v = vehicleRows.find((row) => row.licensePlate === c.plate);
    let startDay = new Date(today.getTime() - c.daysAgo * DAY);
    while (startDay.getDay() === 0 || startDay.getDay() === 6) startDay = new Date(startDay.getTime() - DAY);
    let start = c.daysAgo === 0 ? atTime(startDay, 7, 50 + orders.length % 5) : morning(startDay);
    if (c.status === "pending" && c.daysAgo > 0) start = atTime(startDay, 15, 30);
    if (start > NOW) start = new Date(NOW.getTime() - 2 * 3600000);
    orders.push({ v, key: c.scenario, status: c.status, start, exit: null });
  }

  orders.sort((a, b) => a.start - b.start);

  for (const o of orders) {
    const scenario = SCENARIOS[o.key];
    const unit = o.v.unit;
    const finished = o.status === "returned" || o.status === "completed";

    const [order] = await db
      .insert(repairOrders)
      .values({
        vehicleId: o.v.id,
        receivedBy: pick(RECEIVERS),
        senderPerson: pick(unit.drivers),
        initialCondition: conditionText(scenario),
        repairReason: scenario.reason,
        status: o.status,
        startTime: o.start,
        exitTime: o.exit,
        handoverPerson: o.status === "returned" ? pick(COMMANDERS) : null,
        receiverPerson: o.status === "returned" ? (rand() < 0.7 ? pick(unit.drivers) : unit.officer) : null,
        finalCondition: finished ? scenario.final : null,
        notes:
          o.status === "returned" && rand() < 0.3
            ? pick([
                "Đề nghị đơn vị theo dõi thêm sau 500 km chạy thử.",
                "Đã hướng dẫn lái xe kiểm tra hằng ngày trước khi xuất xe.",
                "Bàn giao kèm phụ tùng cũ đã thay cho đơn vị.",
              ])
            : null,
        createdAt: o.start,
      })
      .returning();

    if (o.status === "pending") continue;

    const team = buildTeam(scenario.team);
    for (const [i, key] of team.entries()) {
      let work = scenario.works[Math.min(i, scenario.works.length - 1)];
      if (o.status === "waiting_parts" && i === 0) work += ` – đang chờ cấp ${scenario.waitingFor}`;
      await db.insert(repairTeamAssignments).values({
        repairOrderId: order.id,
        memberId: memberIds[key],
        isLeader: i === 0,
        workDescription: work,
      });
    }

    let materials = scenario.materials(o.v.cls);
    if (o.status === "waiting_parts") materials = [];
    else if (o.status === "repairing" || o.status === "maintenancing") {
      materials = materials.slice(0, Math.max(1, Math.ceil(materials.length / 2)));
    }

    const end = o.exit || NOW;
    const times = spreadTimes(o.start, end, materials.length);
    for (const [i, [name, quantity, unitName]] of materials.entries()) {
      await db.insert(repairMaterials).values({
        repairOrderId: order.id,
        name,
        quantity,
        note: unitName,
        createdAt: times[i],
      });
    }
  }

  const summary = await db
    .select({ status: repairOrders.status, count: sql`count(*)` })
    .from(repairOrders)
    .groupBy(repairOrders.status);

  console.log(
    `Đã tạo: ${UNITS.length} đơn vị, ${vehicleRows.length} xe, ${MEMBERS.length} thợ, ${orders.length} phiếu sửa chữa`,
  );
  console.log(summary.map((s) => `  ${s.status}: ${s.count}`).join("\n"));
}

run()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error(err);
    process.exit(1);
  });
