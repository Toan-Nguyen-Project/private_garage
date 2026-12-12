import { formatDate } from "../helpers/format.js";
import { REPAIR_STATUS_LABELS, reasonMap } from "../constant/enum.js";
import { getRepairDetail } from "./repair.js";

const ESCAPES = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };

function esc(value) {
  if (value === null || value === undefined || value === "") return "—";
  return String(value).replace(/[&<>"']/g, (ch) => ESCAPES[ch]);
}

function field(label, value) {
  return `<tr><th>${label}</th><td>${esc(value)}</td></tr>`;
}

function table(headers, rows, emptyText) {
  const head = headers.map((h) => `<th class="${h.cls || ""}">${h.title}</th>`).join("");
  const body = rows.length
    ? rows
        .map(
          (cells) =>
            `<tr>${cells.map((c, i) => `<td class="${headers[i].cls || ""}">${esc(c)}</td>`).join("")}</tr>`,
        )
        .join("")
    : `<tr><td class="empty" colspan="${headers.length}">${emptyText}</td></tr>`;

  return `<table class="grid"><thead><tr>${head}</tr></thead><tbody>${body}</tbody></table>`;
}

const STYLE = `
  @page { size: A4; margin: 14mm 15mm; }
  * { box-sizing: border-box; }
  body { margin: 0; font-family: "Times New Roman", serif; font-size: 12pt; color: #000; line-height: 1.35; }
  h1 { margin: 0; text-align: center; font-size: 17pt; letter-spacing: 0.5px; }
  .meta { margin: 2px 0 10px; text-align: center; font-style: italic; }
  h2 { margin: 12px 0 4px; font-size: 12pt; text-transform: uppercase; }
  table { width: 100%; border-collapse: collapse; }
  .fields th { width: 36%; padding: 2px 8px 2px 0; text-align: left; font-weight: normal; vertical-align: top; }
  .fields td { padding: 2px 0; font-weight: bold; white-space: pre-wrap; vertical-align: top; }
  .grid th, .grid td { border: 1px solid #000; padding: 3px 6px; vertical-align: top; }
  .grid th { text-align: center; }
  .grid td { white-space: pre-wrap; }
  .grid .num { width: 12mm; text-align: center; }
  .grid .qty { width: 24mm; text-align: center; }
  .grid .empty { text-align: center; font-style: italic; }
  .signatures { display: flex; margin-top: 20px; text-align: center; break-inside: avoid; }
  .signatures div { flex: 1; }
  .signatures .role { font-weight: bold; text-transform: uppercase; }
  .signatures .hint { font-style: italic; font-size: 11pt; }
  .signatures .name { margin-top: 18mm; font-weight: bold; }
`;

export function buildRepairHtml(repair) {
  const returned = repair.status === "returned";
  const title = returned ? "BIÊN BẢN BÀN GIAO XE" : "PHIẾU SỬA CHỮA";

  const teamRows = repair.teamMembers.map((m, i) => [
    i + 1,
    m.name,
    m.rank,
    m.isLeader ? "Tổ trưởng" : "Thành viên",
    m.workDescription,
  ]);

  const materialRows = repair.materials.map((m, i) => [i + 1, m.name, m.quantity, m.note]);

  const handover = returned
    ? `<h2>Bàn giao</h2>
       <table class="fields">
         ${field("Thời gian ra xưởng", formatDate(repair.exitTime))}
         ${field("Người bàn giao", repair.handoverPerson)}
         ${field("Người nhận xe", repair.receiverPerson)}
         ${field("Tình trạng khi bàn giao", repair.finalCondition)}
         ${field("Ghi chú", repair.notes)}
       </table>`
    : "";

  const signers = returned
    ? [
        ["Người bàn giao", repair.handoverPerson],
        ["Người nhận xe", repair.receiverPerson],
      ]
    : [
        ["Người giao xe", repair.senderPerson],
        ["Người nhận xe", repair.receivedBy],
      ];

  return `<!DOCTYPE html>
<html lang="vi">
<head>
<meta charset="utf-8">
<title>${title} #${repair.id}</title>
<style>${STYLE}</style>
</head>
<body>
  <h1>${title}</h1>
  <div class="meta">Số phiếu: ${repair.id} · Ngày in: ${formatDate(new Date())}</div>

  <h2>Thông tin xe</h2>
  <table class="fields">
    ${field("Biển số", repair.licensePlate)}
    ${field("Loại xe", repair.vehicleType)}
    ${field("Đơn vị", repair.unitName)}
    ${field("Trạng thái", REPAIR_STATUS_LABELS[repair.status] || repair.status)}
  </table>

  <h2>Tiếp nhận</h2>
  <table class="fields">
    ${field("Thời gian vào xưởng", formatDate(repair.startTime))}
    ${field("Lý do", reasonMap[repair.repairReason]?.text || repair.repairReason)}
    ${field("Người giao xe", repair.senderPerson)}
    ${field("Người nhận xe", repair.receivedBy)}
    ${field("Tình trạng khi vào", repair.initialCondition)}
  </table>

  <h2>Tổ sửa chữa</h2>
  ${table(
    [
      { title: "STT", cls: "num" },
      { title: "Họ và tên" },
      { title: "Cấp bậc" },
      { title: "Vai trò" },
      { title: "Nội dung công việc" },
    ],
    teamRows,
    "Chưa phân công",
  )}

  <h2>Vật tư sử dụng</h2>
  ${table(
    [
      { title: "STT", cls: "num" },
      { title: "Tên vật tư" },
      { title: "Số lượng", cls: "qty" },
      { title: "Ghi chú" },
    ],
    materialRows,
    "Không sử dụng vật tư",
  )}

  ${handover}

  <div class="signatures">
    ${signers
      .map(
        ([role, name]) => `<div>
          <div class="role">${role}</div>
          <div class="hint">(Ký, ghi rõ họ tên)</div>
          <div class="name">${name ? esc(name) : ""}</div>
        </div>`,
      )
      .join("")}
  </div>
</body>
</html>`;
}

export async function getRepairPrintout(id) {
  const repair = await getRepairDetail(id);
  const plate = String(repair.licensePlate || "").replace(/[^0-9A-Za-z-]/g, "");
  const prefix = repair.status === "returned" ? "bien-ban-ban-giao" : "phieu-sua-chua";

  return {
    html: buildRepairHtml(repair),
    fileName: [prefix, repair.id, plate].filter(Boolean).join("-") + ".pdf",
  };
}
