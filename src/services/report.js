import { and, asc, eq, gte, isNull, lte, or, sql } from "drizzle-orm";
import writeExcelFile from "write-excel-file/node";
import db from "../db/db.js";
import {
  repairMaterials,
  repairOrders,
  repairTeamAssignments,
  repairTeamMembers,
  units,
  vehicles,
} from "../db/schema.js";
import { REPAIR_STATUS_LABELS, reasonMap } from "../constant/enum.js";

const VIETNAM_UTC_OFFSET_MS = 7 * 60 * 60 * 1000;

function parseRange({ startDate, endDate } = {}) {
  if (!startDate || !endDate) {
    throw new Error("Vui lòng chọn khoảng thời gian báo cáo");
  }

  const start = new Date(startDate);
  const end = new Date(endDate);

  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) {
    throw new Error("Khoảng thời gian không hợp lệ");
  }

  if (start > end) {
    throw new Error("Ngày bắt đầu phải trước ngày kết thúc");
  }

  return { start, end };
}

function between(column, start, end) {
  return and(gte(column, start), lte(column, end));
}

function inRange(date, start, end) {
  return Boolean(date) && date >= start && date <= end;
}

function reasonLabel(reason) {
  return reasonMap[reason]?.text || reason || "";
}

function statusLabel(status) {
  return REPAIR_STATUS_LABELS[status] || status || "";
}

export async function getRepairReport(params = {}) {
  const { start, end } = parseRange(params);
  const unitId = params.unitId ? Number(params.unitId) : null;
  const unitFilter = unitId ? eq(vehicles.unitId, unitId) : undefined;

  const orders = await db
    .select({
      id: repairOrders.id,
      licensePlate: vehicles.licensePlate,
      vehicleType: vehicles.vehicleType,
      unitId: vehicles.unitId,
      unitName: units.name,
      repairReason: repairOrders.repairReason,
      status: repairOrders.status,
      startTime: repairOrders.startTime,
      exitTime: repairOrders.exitTime,
      senderPerson: repairOrders.senderPerson,
      receivedBy: repairOrders.receivedBy,
      handoverPerson: repairOrders.handoverPerson,
      receiverPerson: repairOrders.receiverPerson,
      leaderName: sql`(
        SELECT ${repairTeamMembers.name}
        FROM ${repairTeamAssignments}
        JOIN ${repairTeamMembers} ON ${repairTeamAssignments.memberId} = ${repairTeamMembers.id}
        WHERE ${repairTeamAssignments.repairOrderId} = ${repairOrders.id}
        AND ${repairTeamAssignments.isLeader} = 1
        LIMIT 1
      )`,
    })
    .from(repairOrders)
    .leftJoin(vehicles, eq(repairOrders.vehicleId, vehicles.id))
    .leftJoin(units, eq(vehicles.unitId, units.id))
    .where(
      and(
        lte(repairOrders.startTime, end),
        or(isNull(repairOrders.exitTime), gte(repairOrders.exitTime, start)),
        unitFilter,
      ),
    )
    .orderBy(asc(repairOrders.startTime));

  const materials = await db
    .select({
      name: repairMaterials.name,
      quantity: sql`sum(${repairMaterials.quantity})`,
      orderCount: sql`count(distinct ${repairMaterials.repairOrderId})`,
    })
    .from(repairMaterials)
    .innerJoin(repairOrders, eq(repairMaterials.repairOrderId, repairOrders.id))
    .leftJoin(vehicles, eq(repairOrders.vehicleId, vehicles.id))
    .where(and(between(repairMaterials.createdAt, start, end), unitFilter))
    .groupBy(repairMaterials.name)
    .orderBy(asc(repairMaterials.name));

  const received = orders.filter((o) => inRange(o.startTime, start, end));
  const returned = orders.filter((o) => inRange(o.exitTime, start, end));
  const remaining = orders.filter((o) => !o.exitTime || o.exitTime > end);

  const byReason = Object.keys(reasonMap).map((key) => ({
    key,
    label: reasonLabel(key),
    count: received.filter((o) => o.repairReason === key).length,
  }));

  /** @type {Map<number, { unitName: string, received: number, returned: number, remaining: number }>} */
  const unitMap = new Map();
  for (const order of orders) {
    const key = order.unitId ?? 0;
    if (!unitMap.has(key)) {
      unitMap.set(key, {
        unitName: order.unitName || "Không có đơn vị",
        received: 0,
        returned: 0,
        remaining: 0,
      });
    }
    const row = unitMap.get(key);
    if (inRange(order.startTime, start, end)) row.received += 1;
    if (inRange(order.exitTime, start, end)) row.returned += 1;
    if (!order.exitTime || order.exitTime > end) row.remaining += 1;
  }

  return {
    range: { start, end },
    summary: {
      received: received.length,
      returned: returned.length,
      remaining: remaining.length,
    },
    byReason,
    byUnit: [...unitMap.values()].sort((a, b) =>
      a.unitName.localeCompare(b.unitName, "vi"),
    ),
    materials: materials.map((m) => ({
      name: m.name,
      quantity: Number(m.quantity),
      orderCount: Number(m.orderCount),
    })),
    orders: orders.map((o) => ({
      ...o,
      reasonLabel: reasonLabel(o.repairReason),
      statusLabel: statusLabel(o.status),
    })),
  };
}

function toExcelDate(date) {
  return date ? new Date(date.getTime() + VIETNAM_UTC_OFFSET_MS) : null;
}

function formatDay(date) {
  return date.toLocaleDateString("vi-VN", { timeZone: "Asia/Ho_Chi_Minh" });
}

const bold = (value) => ({ value, fontWeight: "bold" });
const header = (value) => ({
  value,
  fontWeight: "bold",
  backgroundColor: "#E8EBD9",
  borderStyle: "thin",
});
const text = (value) => ({ value: value ?? "", borderStyle: "thin" });
const number = (value) => ({ value, type: Number, borderStyle: "thin" });
const dateCell = (value) =>
  value
    ? { value: toExcelDate(value), type: Date, format: "dd/mm/yyyy hh:mm", borderStyle: "thin" }
    : text("");

function summarySheet(report, unitName) {
  const { range, summary, byReason, byUnit } = report;

  return {
    sheet: "Tổng hợp",
    columns: [{ width: 34 }, { width: 16 }, { width: 16 }, { width: 22 }],
    data: [
      [{ value: "BÁO CÁO XE RA VÀO XƯỞNG", fontWeight: "bold", fontSize: 14 }],
      [text("Từ ngày"), text(formatDay(range.start))],
      [text("Đến ngày"), text(formatDay(range.end))],
      [text("Đơn vị"), text(unitName || "Tất cả")],
      [text("Ngày lập"), text(formatDay(new Date()))],
      [],
      [bold("TỔNG HỢP")],
      [header("Chỉ tiêu"), header("Số xe")],
      [text("Xe vào xưởng trong kỳ"), number(summary.received)],
      [text("Xe bàn giao trong kỳ"), number(summary.returned)],
      [text("Xe còn trong xưởng cuối kỳ"), number(summary.remaining)],
      [],
      [bold("XE VÀO XƯỞNG THEO LÝ DO")],
      [header("Lý do"), header("Số xe")],
      ...byReason.map((r) => [text(r.label), number(r.count)]),
      [],
      [bold("THEO ĐƠN VỊ")],
      [header("Đơn vị"), header("Vào xưởng"), header("Bàn giao"), header("Còn trong xưởng")],
      ...byUnit.map((u) => [
        text(u.unitName),
        number(u.received),
        number(u.returned),
        number(u.remaining),
      ]),
    ],
  };
}

function detailSheet(report) {
  const columns = [
    ["STT", 6],
    ["Biển số", 14],
    ["Loại xe", 14],
    ["Đơn vị", 20],
    ["Lý do", 12],
    ["Trạng thái", 16],
    ["Ngày vào", 17],
    ["Ngày ra", 17],
    ["Tổ trưởng", 20],
    ["Người đưa xe", 18],
    ["Người tiếp nhận", 18],
    ["Người bàn giao", 18],
    ["Người nhận xe", 18],
  ];

  return {
    sheet: "Chi tiết",
    columns: columns.map(([, width]) => ({ width })),
    stickyRowsCount: 1,
    data: [
      columns.map(([title]) => header(title)),
      ...report.orders.map((o, index) => [
        number(index + 1),
        text(o.licensePlate),
        text(o.vehicleType),
        text(o.unitName),
        text(o.reasonLabel),
        text(o.statusLabel),
        dateCell(o.startTime),
        dateCell(o.exitTime),
        text(o.leaderName),
        text(o.senderPerson),
        text(o.receivedBy),
        text(o.handoverPerson),
        text(o.receiverPerson),
      ]),
    ],
  };
}

function materialSheet(report) {
  return {
    sheet: "Vật tư",
    columns: [{ width: 6 }, { width: 36 }, { width: 14 }, { width: 16 }],
    stickyRowsCount: 1,
    data: [
      [header("STT"), header("Tên vật tư"), header("Tổng số lượng"), header("Số phiếu sử dụng")],
      ...report.materials.map((m, index) => [
        number(index + 1),
        text(m.name),
        number(m.quantity),
        number(m.orderCount),
      ]),
    ],
  };
}

/**
 * @param {import("../shared/ipcContract.ts").ReportParams} params
 * @param {string} filePath
 */
export async function exportRepairReport(params, filePath) {
  const report = await getRepairReport(params);

  let unitName = null;
  if (params.unitId) {
    const [unit] = await db
      .select({ name: units.name })
      .from(units)
      .where(eq(units.id, Number(params.unitId)));
    unitName = unit?.name ?? null;
  }

  await writeExcelFile([
    summarySheet(report, unitName),
    detailSheet(report),
    materialSheet(report),
  ]).toFile(filePath);

  return { path: filePath, rows: report.orders.length };
}

export function defaultReportFileName({ startDate, endDate }) {
  const day = (value) =>
    new Date(value)
      .toLocaleDateString("vi-VN", { timeZone: "Asia/Ho_Chi_Minh" })
      .replace(/\//g, "-");

  return `bao-cao-xe-ra-vao_${day(startDate)}_den_${day(endDate)}.xlsx`;
}
