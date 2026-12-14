import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import electronPath from "electron";
import { _electron as electron } from "playwright-core";

const PROJECT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

// Bản dev đặt DB ở <cwd>/data/app.db nên chạy trong thư mục tạm để không đụng dữ liệu thật.
const WORK = fs.mkdtempSync(path.join(os.tmpdir(), "garage-e2e-"));
const OUT = path.join(WORK, "out");
fs.mkdirSync(OUT);
fs.cpSync(path.join(PROJECT, "drizzle"), path.join(WORK, "drizzle"), { recursive: true });

const results = [];
const consoleErrors = [];
let step = "";

function record(name, ok, detail = "") {
  results.push({ name, ok, detail });
  console.log(`${ok ? "PASS" : "FAIL"}  ${name}${detail ? "  — " + detail : ""}`);
}

async function check(name, fn) {
  step = name;
  try {
    const detail = await fn();
    record(name, true, typeof detail === "string" ? detail : "");
  } catch (err) {
    record(name, false, err.message.split("\n")[0]);
  }
}

function assert(cond, msg) {
  if (!cond) throw new Error(msg);
}

const app = await electron.launch({ executablePath: electronPath, args: [PROJECT], cwd: WORK });

const page = await app.firstWindow({ timeout: 20000 }).catch(() => {
  console.error("Không mở được cửa sổ ứng dụng. Hãy đóng app đang chạy (npm start) rồi chạy lại.");
  process.exit(1);
});
page.on("console", (m) => {
  if (m.type() === "error") consoleErrors.push(`[${step}] ${m.text()}`);
});
page.on("pageerror", (e) => consoleErrors.push(`[${step}] pageerror: ${e.message}`));

await app.evaluate(({ dialog }, out) => {
  let n = 0;
  dialog.showSaveDialog = async (...args) => {
    const opts = args.length > 1 ? args[1] : args[0];
    return { canceled: false, filePath: `${out}/${++n}-${opts.defaultPath}` };
  };
  dialog.showOpenDialog = async () => ({ canceled: true, filePaths: [] });
}, OUT);

const call = (fn, ...args) =>
  page.evaluate(
    async ([fn, args]) => {
      const target = fn.split(".").reduce((o, k) => o[k], window.api);
      const parent = fn.split(".").slice(0, -1).reduce((o, k) => o[k], window.api);
      return target.apply(parent, args);
    },
    [fn, args],
  );
const ok = async (fn, ...args) => {
  const res = await call(fn, ...args);
  assert(res && res.ok === true, `${fn}: ${JSON.stringify(res).slice(0, 200)}`);
  return res.data;
};
const fails = async (fn, ...args) => {
  const res = await call(fn, ...args);
  assert(res && res.ok === false, `${fn} lẽ ra phải lỗi: ${JSON.stringify(res).slice(0, 200)}`);
  return res;
};

async function goto(hash, expectText) {
  await page.evaluate((h) => (location.hash = h), hash);
  await page.waitForTimeout(700);
  assert(
    (await page.evaluate(() => location.hash)).startsWith(`#${hash}`) || hash === "",
    `không ở trang ${hash}, đang ở ${await page.evaluate(() => location.hash)}`,
  );
  if (expectText) await page.getByText(expectText).first().waitFor({ timeout: 5000 });
}

async function login(username, password) {
  await page.getByPlaceholder("Tên đăng nhập").fill(username);
  await page.getByPlaceholder("Mật khẩu").fill(password);
  await page.locator("button[type=submit]").click();
}

await page.waitForLoadState("domcontentloaded");

await check("preload: window.api có đủ namespace", async () => {
  const keys = await page.evaluate(() => Object.keys(window.api).sort().join(","));
  for (const k of ["backup", "dashboard", "login", "repair", "report", "teamMember", "unit", "update", "vehicle"]) {
    assert(keys.includes(k), `thiếu ${k}`);
  }
  return keys;
});

await check("chưa đăng nhập: auth:session trả data null", async () => {
  const s = await ok("getSession");
  assert(s === null, JSON.stringify(s));
});

await check("chưa đăng nhập: unit:list bị chặn UNAUTHENTICATED + listener được gọi", async () => {
  await page.evaluate(() => {
    window.__unauth = 0;
    window.__off = window.api.onUnauthenticated(() => window.__unauth++);
  });
  const res = await fails("unit.list", {});
  assert(res.code === "UNAUTHENTICATED", res.code);
  const n = await page.evaluate(() => window.__unauth);
  await page.evaluate(() => window.__off());
  await fails("unit.list", {});
  const n2 = await page.evaluate(() => window.__unauth);
  assert(n >= 1 && n2 === n, `listener gọi ${n} lần, sau khi hủy: ${n2}`);
});

await check("router: trang cần đăng nhập chuyển về /login", async () => {
  await page.evaluate(() => (location.hash = "/units"));
  await page.waitForTimeout(700);
  const h = await page.evaluate(() => location.hash);
  assert(h.includes("/login"), h);
});

await check("đăng nhập sai mật khẩu báo lỗi", async () => {
  const res = await fails("login", { username: "admin", password: "sai-mat-khau" });
  assert(res.error === "Sai mật khẩu", res.error);
});

await check("đăng nhập qua giao diện (admin)", async () => {
  await goto("/login");
  await login("admin", "123456");
  await page.waitForFunction(() => location.hash.includes("/dashboard"), null, { timeout: 8000 });
  const s = await ok("getSession");
  assert(s?.username === "admin", JSON.stringify(s));
  return `session: ${JSON.stringify(s)}`;
});

const pages = [
  ["/dashboard", null],
  ["/units", null],
  ["/units/create", null],
  ["/vehicles", null],
  ["/vehicles/create", null],
  ["/teams", null],
  ["/teams/create", null],
  ["/repairs", null],
  ["/repairs/create", null],
  ["/histories", null],
  ["/reports", null],
  ["/backup", null],
  ["/change-password", null],
];
for (const [hash] of pages) {
  await check(`giao diện: mở trang ${hash}`, async () => {
    const before = consoleErrors.length;
    await goto(hash);
    await page.screenshot({ path: `${OUT}/page${hash.replaceAll("/", "_")}.png` });
    assert(consoleErrors.length === before, consoleErrors.slice(before).join(" | "));
  });
}

const tag = `E2E-${Date.now() % 100000}`;
let unitId, unit2Id, vehicleId, memberId, member2Id, orderId, assignId, materialId;

await check("đơn vị: create / getById / update / list / getAll", async () => {
  const u = await ok("unit.create", { name: `Đơn vị ${tag}` });
  unitId = u.id;
  unit2Id = (await ok("unit.create", { name: `Đơn vị phụ ${tag}` })).id;
  const g = await ok("unit.getById", unitId);
  assert(g.name === `Đơn vị ${tag}`, JSON.stringify(g));
  const up = await ok("unit.update", unitId, { name: `Đơn vị ${tag} (sửa)` });
  assert(up.name.endsWith("(sửa)"), JSON.stringify(up));
  const l = await ok("unit.list", { keyword: tag, page: 1, pageSize: 10 });
  assert(l.total === 2 && l.data.length === 2, JSON.stringify(l));
  const all = await ok("unit.getAll");
  assert(all.some((x) => x.id === unitId), "getAll thiếu đơn vị mới");
  assert(g.createdAt instanceof Object, "createdAt không phải Date");
  return `id=${unitId}`;
});

await check("đơn vị: update thiếu id báo 'Thiếu mã đơn vị'", async () => {
  const r = await fails("unit.update", null, { name: "x" });
  assert(r.error === "Thiếu mã đơn vị", r.error);
});

await check("xe: create (chuẩn hóa biển số) / getById / update / list", async () => {
  const v = await ok("vehicle.create", { licensePlate: ` 99a-${tag.slice(4)} `, vehicleType: "Xe tải", unitId });
  vehicleId = v.id;
  assert(v.licensePlate === `99A-${tag.slice(4)}`, v.licensePlate);
  const g = await ok("vehicle.getById", vehicleId);
  assert(g.unitName?.includes(tag), JSON.stringify(g));
  const up = await ok("vehicle.update", vehicleId, { vehicleType: "Xe con", unitId });
  assert(up.vehicleType === "Xe con", JSON.stringify(up));
  const l = await ok("vehicle.list", { keyword: tag.slice(4) });
  assert(l.total === 1, JSON.stringify(l));
  return `biển số ${v.licensePlate}`;
});

await check("xe: trùng biển số bị từ chối", async () => {
  await fails("vehicle.create", { licensePlate: `99A-${tag.slice(4)}`, unitId });
});

await check("đơn vị: không xóa được khi còn xe", async () => {
  const r = await fails("unit.delete", unitId);
  assert(r.error === "Không thể xóa vì đơn vị đang có xe", r.error);
});

await check("thợ: create / get / update / list", async () => {
  memberId = (await ok("teamMember.create", { name: `Thợ A ${tag}`, rank: "Thượng sĩ", position: "Tổ trưởng" })).id;
  member2Id = (await ok("teamMember.create", { name: `Thợ B ${tag}`, rank: "Trung sĩ", position: "Thợ" })).id;
  const g = await ok("teamMember.get", memberId);
  assert(g.rank === "Thượng sĩ", JSON.stringify(g));
  const up = await ok("teamMember.update", memberId, { name: `Thợ A ${tag}`, rank: "Thiếu úy", position: "Tổ trưởng" });
  assert(up.rank === "Thiếu úy", JSON.stringify(up));
  const l = await ok("teamMember.list", { keyword: tag });
  assert(l.total === 2, JSON.stringify(l));
});

await check("phiếu sửa chữa: create / get / list (dashboard)", async () => {
  const r = await ok("repair.create", {
    vehicleId,
    repairReason: "repair",
    initialCondition: "Hỏng phanh",
    receivedBy: " Nguyễn Văn Nhận ",
    senderPerson: "Trần Văn Gửi",
  });
  orderId = r.id;
  const d = await ok("repair.get", orderId);
  assert(d.status === "pending" && d.receivedBy === "Nguyễn Văn Nhận", JSON.stringify(d).slice(0, 200));
  assert(Array.isArray(d.teamMembers) && Array.isArray(d.materials), "thiếu teamMembers/materials");
  const l = await ok("repair.list", { status: "dashboard", keyword: tag.slice(4) });
  assert(l.total === 1 && l.data[0].id === orderId, JSON.stringify(l).slice(0, 200));
  return `id=${orderId}`;
});

await check("phiếu: get id không tồn tại báo lỗi", async () => {
  const r = await fails("repair.get", 99999999);
  assert(r.error === "Không tìm thấy phiếu sửa chữa", r.error);
});

await check("phiếu: updateStatus → repairing", async () => {
  await ok("repair.updateStatus", orderId, "repairing");
  const d = await ok("repair.get", orderId);
  assert(d.status === "repairing", d.status);
});

await check("phân công: assign / trùng / leader duy nhất / update / remove", async () => {
  const members = await ok("repair.listTeamMembers");
  assert(members.some((m) => m.id === memberId), "listTeamMembers thiếu thợ mới");
  assignId = (await ok("repair.assignMember", { repairOrderId: orderId, memberId, isLeader: true, workDescription: "Thay phanh" })).id;
  const dup = await fails("repair.assignMember", { repairOrderId: orderId, memberId, isLeader: false });
  assert(dup.error.includes("đã có trong tổ"), dup.error);
  const a2 = await ok("repair.assignMember", { repairOrderId: orderId, memberId: member2Id, isLeader: true });
  let d = await ok("repair.get", orderId);
  const leaders = d.teamMembers.filter((m) => m.isLeader);
  assert(leaders.length === 1 && leaders[0].memberId === member2Id, JSON.stringify(d.teamMembers));
  await ok("repair.updateMember", { id: assignId, repairOrderId: orderId, isLeader: true, workDescription: "Thay phanh + dầu" });
  d = await ok("repair.get", orderId);
  const l2 = d.teamMembers.filter((m) => m.isLeader);
  assert(l2.length === 1 && l2[0].id === assignId && l2[0].workDescription === "Thay phanh + dầu", JSON.stringify(d.teamMembers));
  await ok("repair.removeMember", a2.id);
  d = await ok("repair.get", orderId);
  assert(d.teamMembers.length === 1, JSON.stringify(d.teamMembers));
  const list = await ok("repair.list", { status: "repairing", keyword: tag.slice(4) });
  assert(list.data[0].leaderName === `Thợ A ${tag}`, JSON.stringify(list.data[0]));
});

await check("thợ: không xóa được khi đã được phân công", async () => {
  const r = await fails("teamMember.delete", memberId);
  assert(r.error.startsWith("Không thể xóa"), r.error);
});

await check("vật tư: add / update / remove", async () => {
  materialId = (await ok("repair.addMaterial", { repairOrderId: orderId, name: "Má phanh", quantity: 4, note: "Bộ trước" })).id;
  const m2 = await ok("repair.addMaterial", { repairOrderId: orderId, name: "Dầu phanh", quantity: 1 });
  const up = await ok("repair.updateMaterial", materialId, { name: "Má phanh", quantity: 2, note: "Bộ trước" });
  assert(up.quantity === 2, JSON.stringify(up));
  await ok("repair.removeMaterial", m2.id);
  const d = await ok("repair.get", orderId);
  assert(d.materials.length === 1 && d.materials[0].quantity === 2, JSON.stringify(d.materials));
});

await check("giao diện: trang chi tiết / xem phiếu hiển thị dữ liệu", async () => {
  const before = consoleErrors.length;
  await goto(`/repairs/${orderId}`, "Má phanh");
  await page.screenshot({ path: `${OUT}/repair-detail.png`, fullPage: true });
  await goto(`/repairs/${orderId}/view`, `Thợ A ${tag}`);
  await goto(`/repairs/${orderId}/done`);
  await goto(`/units/${unitId}/edit`);
  await goto(`/vehicles/${vehicleId}/edit`);
  await goto(`/teams/${memberId}/edit`);
  assert(consoleErrors.length === before, consoleErrors.slice(before).join(" | "));
});

await check("in: xuất PDF phiếu sửa chữa (hộp thoại lưu được giả lập)", async () => {
  const r = await ok("repair.exportPdf", orderId);
  const buf = fs.readFileSync(r.path);
  assert(buf.subarray(0, 4).toString() === "%PDF" && buf.length > 5000, `file ${buf.length} byte`);
  return `${path.basename(r.path)} (${buf.length} byte)`;
});

await check("thống kê dashboard", async () => {
  const s = await ok("dashboard.getStats");
  assert(["total", "repairing", "waiting", "completed"].every((k) => typeof s[k] === "number"), JSON.stringify(s));
  assert(s.repairing >= 1, JSON.stringify(s));
  return JSON.stringify(s);
});

await check("bàn giao xe: updateHandover → returned, có exitTime", async () => {
  await ok("repair.updateStatus", orderId, "completed");
  await ok("repair.updateHandover", orderId, {
    exitTime: Date.now(),
    handoverPerson: "Người giao",
    receiverPerson: "Người nhận",
    finalCondition: "Tốt",
    notes: "E2E",
  });
  const d = await ok("repair.get", orderId);
  assert(d.status === "returned" && d.exitTime && d.receiverPerson === "Người nhận", JSON.stringify(d).slice(0, 300));
  const hist = await ok("repair.list", { status: "returned", keyword: tag.slice(4), startDate: Date.now() - 3600e3, endDate: Date.now() + 3600e3 });
  assert(hist.total === 1, JSON.stringify(hist).slice(0, 200));
  const dash = await ok("repair.list", { status: "dashboard", keyword: tag.slice(4) });
  assert(dash.total === 0, "phiếu đã bàn giao vẫn ở dashboard");
});

await check("in: PDF biên bản bàn giao sau khi trả xe", async () => {
  const r = await ok("repair.exportPdf", orderId);
  assert(path.basename(r.path).includes("bien-ban-ban-giao"), r.path);
  return path.basename(r.path);
});

await check("báo cáo: get theo khoảng thời gian + lọc đơn vị", async () => {
  const params = { startDate: Date.now() - 86400e3, endDate: Date.now() + 86400e3, unitId };
  const r = await ok("report.get", params);
  assert(r.summary.received === 1 && r.summary.returned === 1 && r.summary.remaining === 0, JSON.stringify(r.summary));
  assert(r.materials.some((m) => m.name === "Má phanh" && m.quantity === 2), JSON.stringify(r.materials));
  assert(r.byUnit.length === 1 && r.byUnit[0].unitName.includes(tag), JSON.stringify(r.byUnit));
  return JSON.stringify(r.summary);
});

await check("báo cáo: thiếu khoảng thời gian / ngày ngược báo lỗi", async () => {
  await fails("report.get", {});
  const r = await fails("report.get", { startDate: Date.now(), endDate: Date.now() - 86400e3 });
  assert(r.error === "Ngày bắt đầu phải trước ngày kết thúc", r.error);
});

await check("báo cáo: xuất Excel (hộp thoại lưu được giả lập)", async () => {
  const r = await ok("report.export", { startDate: Date.now() - 86400e3, endDate: Date.now() + 86400e3 });
  const buf = fs.readFileSync(r.path);
  assert(buf.subarray(0, 2).toString() === "PK" && r.rows >= 1, `rows=${r.rows}`);
  return `${path.basename(r.path)}, ${r.rows} dòng`;
});

await check("giao diện: trang Báo cáo chạy truy vấn", async () => {
  const before = consoleErrors.length;
  await goto("/reports");
  await page.screenshot({ path: `${OUT}/reports.png`, fullPage: true });
  assert(consoleErrors.length === before, consoleErrors.slice(before).join(" | "));
});

await check("xóa: xe có phiếu bị từ chối; đơn vị trống / thợ chưa phân công xóa được", async () => {
  const r = await fails("vehicle.delete", vehicleId);
  assert(r.error.startsWith("Không thể xóa"), r.error);
  await ok("unit.delete", unit2Id);
  await ok("teamMember.delete", member2Id);
  const l = await ok("unit.list", { keyword: tag });
  assert(l.total === 1, JSON.stringify(l));
});

await check("xe: tạo + xóa xe chưa có phiếu", async () => {
  const v = await ok("vehicle.create", { licensePlate: `98B-${tag.slice(4)}`, unitId });
  await ok("vehicle.delete", v.id);
  const g = await call("vehicle.getById", v.id);
  assert(g.ok && g.data == null, JSON.stringify(g));
});

await check("cập nhật: getState / check / install ở bản dev", async () => {
  const s = await ok("update.getState");
  assert(s.supported === false && s.status === "idle", JSON.stringify(s));
  const c = await fails("update.check");
  assert(c.error.includes("Chỉ kiểm tra cập nhật"), c.error);
  const i = await fails("update.install");
  assert(i.error.includes("Chưa có bản cập nhật"), i.error);
  const off = await page.evaluate(() => typeof window.api.update.onState(() => {}));
  assert(off === "function", off);
  return JSON.stringify(s);
});

let exportedName;
await check("sao lưu: list / export / restoreFromFile hủy / delete", async () => {
  const before = await ok("backup.list");
  assert(typeof before.dir === "string" && Array.isArray(before.items), JSON.stringify(before).slice(0, 200));
  const e = await ok("backup.export");
  assert(fs.existsSync(e.path) && e.size > 0, JSON.stringify(e));
  const canceled = await ok("backup.restoreFromFile");
  assert(canceled.canceled === true, JSON.stringify(canceled));
  const bad = await fails("backup.delete", "../app.db");
  assert(bad.error === "Tên file sao lưu không hợp lệ", bad.error);
  const missing = await fails("backup.delete", "khong-ton-tai.db");
  assert(missing.error === "Không tìm thấy file sao lưu", missing.error);
  exportedName = before.items.find((i) => i.type === "auto")?.name ?? before.items[0].name;
  return `${before.items.length} bản sao lưu, export ${e.size} byte`;
});

await check("đổi mật khẩu: sai mật khẩu cũ / trùng / thành công → phiên kết thúc", async () => {
  const wrong = await fails("changePassword", { currentPassword: "sai", newPassword: "abcdef" });
  assert(wrong.error === "Mật khẩu hiện tại không đúng", wrong.error);
  const same = await fails("changePassword", { currentPassword: "123456", newPassword: "123456" });
  assert(same.error.includes("trùng"), same.error);
  await ok("changePassword", { currentPassword: "123456", newPassword: "e2e-654321" });
  const after = await fails("unit.list", {});
  assert(after.code === "UNAUTHENTICATED", JSON.stringify(after));
});

await check("đăng nhập lại bằng mật khẩu mới, đổi lại mật khẩu cũ", async () => {
  await ok("login", { username: " ADMIN ", password: "e2e-654321" });
  await ok("changePassword", { currentPassword: "e2e-654321", newPassword: "123456" });
  await ok("login", { username: "admin", password: "123456" });
});

await check("đăng xuất: logout → session null, kênh bị chặn", async () => {
  await ok("logout");
  assert((await ok("getSession")) === null, "session còn");
  const r = await fails("repair.list", {});
  assert(r.code === "UNAUTHENTICATED", r.code);
});

await check("sao lưu: khôi phục từ bản đã lưu (app tự thoát sau 1,5 giây)", async () => {
  await ok("login", { username: "admin", password: "123456" });
  const exited = new Promise((resolve) => app.process().once("exit", resolve));
  const r = await ok("backup.restoreStored", exportedName);
  assert(r.safetyCopy && r.restarting === false, JSON.stringify(r));
  await Promise.race([exited, new Promise((_, rej) => setTimeout(() => rej(new Error("app không thoát")), 8000))]);
  return path.basename(r.safetyCopy);
});

console.log("\n==== Lỗi console renderer ====");
console.log(consoleErrors.length ? consoleErrors.join("\n") : "(không có)");
const failed = results.filter((r) => !r.ok);
console.log(`\n==== ${results.length - failed.length}/${results.length} PASS ====`);
await app.close().catch(() => {});

if (failed.length || consoleErrors.length || process.argv.includes("--keep")) {
  console.log(`DB, ảnh chụp các trang và file đã xuất: ${WORK}`);
} else {
  fs.rmSync(WORK, { recursive: true, force: true, maxRetries: 5, retryDelay: 500 });
}

process.exit(failed.length || consoleErrors.length ? 1 : 0);
