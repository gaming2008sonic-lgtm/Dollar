import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";
export * from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
export * from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

const app = initializeApp({
  apiKey: "AIzaSyD05qBet48v4rlezQ01xImMo1fhy4HGozc",
  authDomain: "dollar-c27e6.firebaseapp.com",
  projectId: "dollar-c27e6",
  storageBucket: "dollar-c27e6.firebasestorage.app",
  messagingSenderId: "852656332883",
  appId: "1:852656332883:web:76bc7455059252e70de6a6"
});
export const auth = getAuth(app), db = getFirestore(app);
export const $ = id => document.getElementById(id);
export const esc = s => String(s ?? "").replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
export const rs = n => "Rs. " + Number(n || 0).toLocaleString("en-LK");
export const delivery = g => 450 + (Math.max(1, Math.ceil(g / 1000)) - 1) * 100;
export const lines = o => o.items || [o];
export const sales = o => lines(o).reduce((t, i) => t + i.sell * i.qty, 0);
export const costs = o => lines(o).reduce((t, i) => t + i.cost * i.qty, 0);
export const profit = o => sales(o) - costs(o);
const label = i => esc([i.code, i.product, i.color, i.size].filter(Boolean).join(" / ")) + " × " + i.qty;
export const match = (o, q, s) => (!s || o.status === s) && JSON.stringify([o.customer, o.city, o.phone, o.phone2, o.waybill, lines(o).map(i => [i.code, i.product])]).toLowerCase().includes(q.trim().toLowerCase());
export const newest = snap => snap.docs.map(d => ({ id: d.id, ...d.data() }))
  .sort((a, b) => (b.createdAt?.seconds ?? 9e12) - (a.createdAt?.seconds ?? 9e12));
export function money(orders, payouts) {
  const sum = (a, f) => a.reduce((t, x) => t + f(x), 0);
  const earned = sum(orders.filter(o => o.status === "delivered"), profit);
  const pending = sum(orders.filter(o => ["pending", "confirmed", "shipped"].includes(o.status)), profit);
  const paid = sum(payouts, p => p.amount);
  const fees = sum(orders.filter(o => o.status === "returned"), o => Number(o.returnFee || 0));
  return { earned, pending, paid, due: earned - paid - fees };
}
export const cards = m => [["We owe", m.due], ["Paid out", m.paid], ["Earned", m.earned], ["On the way", m.pending]]
  .map(([l, v]) => `<div class="stat"><span>${l}</span><b>${rs(v)}</b></div>`).join("");
export const table = (heads, rows) => rows.length
  ? `<div class="scroll"><table><tr>${heads.map(h => `<th>${h}</th>`).join("")}</tr>${rows.map(r => `<tr>${r.map((c, i) => `<td data-l="${heads[i]}">${c}</td>`).join("")}</tr>`).join("")}</table></div>`
  : `<p class="empty">Nothing here yet.</p>`;
const ICON = { chat: "M4 5h16v11H9l-5 4z", rank: "M8 4h8v5a4 4 0 01-8 0zM8 6H4c0 3 1 4 4 4M16 6h4c0 3-1 4-4 4M12 13v5M8 20h8", dash: "M4 20V10M10 20V4M16 20v-7M22 20H2", home: "M3 11 12 3l9 8M5 10v10h14V10", new: "M12 5v14M5 12h14", orders: "M4 7l8-4 8 4v10l-8 4-8-4zM4 7l8 4 8-4M12 11v10",
  me: "M12 12a4 4 0 100-8 4 4 0 000 8zM4 21c1-8 15-8 16 0", payroll: "M3 6h18v12H3zM12 14a2 2 0 100-4 2 2 0 000 4z", products: "M3 3h8l10 10-8 8L3 11zM8 8h.01",
  notes: "M6 16v-5a6 6 0 0112 0v5l2 2H4zM10 21h4", out: "M10 4H4v16h6M9 12h12M17 8l4 4-4 4" };
export function tabs() {
  document.querySelectorAll("nav button").forEach(b => b.innerHTML =
    `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${ICON[b.dataset.t || "out"]}"/></svg><span>${b.textContent}</span>`);
  document.querySelectorAll("nav button[data-t]").forEach(b => b.onclick = () => {
    document.querySelectorAll("nav button[data-t]").forEach(x => x.classList.toggle("on", x === b));
    document.querySelectorAll(".page").forEach(p => p.hidden = p.id !== b.dataset.t);
  });
}
export const ST = ["pending","confirmed","shipped","delivered","returned","cancelled"];
export const item = o => lines(o).map(label).join("<br>");
export const steps = s => ST.indexOf(s) > 3 ? `<p class="bad">Order ${esc(s)}</p>`
  : `<ol class="steps">${["Placed","Confirmed","Shipped","Delivered"].map((l, i) => `<li class="${i <= ST.indexOf(s) ? "done" : ""}">${l}</li>`).join("")}</ol>`;
export const bill = o => `<p>${lines(o).map(i => `${label(i)} at ${rs(i.sell)}: ${rs(i.sell * i.qty)}`).join("<br>")}<br>Items total: ${rs(sales(o))}<br>Delivery charge (added): + ${rs(o.delivery)}<br><b>${prepaid(o) ? "Total, paid online (courier collects nothing)" : "Total to collect"}: ${rs(sales(o) + o.delivery)}</b></p>`;
export const bankText = b => !b ? "Not added" : typeof b === "string" ? esc(b) : [b.name, b.bank, b.branch, b.acc].map(esc).join("<br>");
const bars = rows => { const max = Math.max(1, ...rows.map(r => r[1]));
  return rows.map(([l, v]) => `<div class="bar"><span>${l}</span><i><em style="width:${v / max * 100}%"></em></i><b>${v}</b></div>`).join(""); };
export function insights(orders, label, value) {
  const done = orders.filter(o => o.status === "delivered"), back = orders.filter(o => o.status === "returned").length;
  const tiles = [["Total orders", orders.length], [label, rs(done.reduce((t, o) => t + value(o), 0))], ["Delivered", done.length],
    ["Delivery success", done.length + back ? Math.round(done.length / (done.length + back) * 100) + "%" : "No results yet"]];
  const days = [6, 5, 4, 3, 2, 1, 0].map(n => { const d = new Date(); d.setDate(d.getDate() - n);
    return [d.toLocaleDateString("en-GB", { weekday: "short", day: "numeric" }), orders.filter(o => (o.createdAt?.toDate() ?? new Date()).toDateString() === d.toDateString()).length]; });
  const top = {}; orders.filter(o => !["cancelled", "returned"].includes(o.status)).flatMap(lines).forEach(i => top[i.product] = (top[i.product] || 0) + i.qty);
  const best = Object.entries(top).sort((a, b) => b[1] - a[1]).slice(0, 5).map(([n, q]) => [esc(n), q]);
  return `<div class="stats">${tiles.map(([l, v]) => `<div class="stat"><span>${l}</span><b>${v}</b></div>`).join("")}</div>
    <div class="card"><h3>Orders in the last 7 days</h3>${bars(days)}</div>
    <div class="card"><h3>Orders by status</h3>${bars(ST.map(s => [s, orders.filter(o => o.status === s).length]))}</div>
    <div class="card"><h3>Best selling items</h3>${best.length ? bars(best) : "No sales yet."}</div>`;
}
export const PER_ORDER = 10, PER_REFERRAL = 1.5;
export const LEVELS = [[0,"Bronze"],[100,"Silver"],[250,"Gold"],[500,"Platinum"],[900,"Diamond"],[1500,"Crimson"],[2300,"Iridescent"],[3500,"Grandmaster"]];
export const level = p => LEVELS.filter(l => p >= l[0]).length - 1;
export const refCode = id => id.slice(0, 6).toUpperCase();
const SHADE = ["#b8733a","#98a6b8","#e3a812","#25b5a8","#3d8bff","#c4122f","#c55cff","#141c5c"];
export const emblem = i => `<svg class="emblem" viewBox="0 0 40 44" aria-hidden="true"><path d="M20 2 37 8v14c0 10-8 17-17 20C11 39 3 32 3 22V8z" fill="${SHADE[i]}" stroke="#fff" stroke-width="2"/><path d="m20 11 3 7 8 .6-6 5 2 7.4-7-4-7 4 2-7.4-6-5 8-.6z" fill="#fff"/></svg>`;
export function rankName(p) { const i = level(p), [base, name] = LEVELS[i], next = LEVELS[i + 1];
  return next ? name + " " + ["I", "II", "III"][Math.floor((p - base) / (next[0] - base) * 3)] : name; }
export const medal = i => ["👑", "🥈", "🥉"][i] || "#" + (i + 1);
export function season(back = 0) { const d = new Date(), q = Math.floor(d.getMonth() / 3) - back,
  start = new Date(d.getFullYear(), q * 3, 1), end = new Date(d.getFullYear(), q * 3 + 3, 1);
  return { key: start.getFullYear() + "-Q" + (start.getMonth() / 3 + 1), start, end }; }
export const within = (o, s) => { const d = (o.deliveredAt || o.createdAt)?.toDate() ?? new Date(); return d >= s.start && d < s.end; };
export function madeName(id) { const n = [...id].reduce((t, c) => t * 31 + c.charCodeAt(0) >>> 0, 7);
  return ["Swift", "Neon", "Royal", "Cosmic", "Turbo", "Mystic", "Blazing", "Silent"][n % 8] + " " + ["Falcon", "Tiger", "Comet", "Dragon", "Panther", "Phoenix", "Shark", "Wolf"][(n >>> 3) % 8] + " " + (n % 90 + 10); }
export const rankList = (rows, me) => rows.length ? rows.map((r, i) => `<div class="rank ${r.id === me ? "me" : ""}"><b>${medal(i)}</b><span>${emblem(r.level)} ${esc(r.name)}<small>${rankName(r.total || 0)}</small></span><b>${r.points}</b></div>`).join("") : `<p class="empty">No ranks yet.</p>`;
// Edit your terms here. After a change, raise TERMS_VERSION by 1 so resellers must accept again.
export const TERMS_VERSION = 1;
export const TERMS = [
  ["Who can join", "You must be 18 or older and give true details. ANANMANAN approves each account and may block it for breaking these terms."],
  ["Your account", "One account per person. Keep your password private."],
  ["Prices", "You buy at our reseller price and set your own selling price, not below ours."],
  ["Delivery", "Rs. 450 up to 1 kg, plus Rs. 100 for each extra kg or part of one, charged to the customer."],
  ["Orders", "You are responsible for correct customer details. You can cancel only while an order is pending."],
  ["Payments", "Your profit is earned once an order is delivered, and is paid every two weeks to your bank account."],
  ["Returns", "Returned orders earn no profit or points, and the return delivery fee is deducted from your balance."],
  ["Honest selling", "Do not make false claims about products or pose as ANANMANAN itself. Fake orders lead to blocking."],
  ["Points and gifts", "Points have no cash value. We may correct points earned unfairly, and season gifts are decided by ANANMANAN."],
  ["Your data", "We store your contact, identity and bank details to run your account and pay you, and share customer delivery details with our courier. You can ask us to correct or delete your details."],
  ["Changes", "We will notify you of changes, and you must accept them to continue."]
];
export const termsHtml = () => `<ol>${TERMS.map(([h, t]) => `<li><b>${h}.</b> ${t}</li>`).join("")}</ol>`;
// Drawn on a canvas so Sinhala and Tamil names print correctly
export function receiptPdf(o) {
  if (!window.jspdf) return alert("The PDF tool didn't load. Check your internet and refresh.");
  const c = document.createElement("canvas"); c.width = 1240; c.height = 1754;
  const x = c.getContext("2d"); let y = 250;
  x.fillStyle = "#fff"; x.fillRect(0, 0, 1240, 1754);
  x.fillStyle = "#1438ff"; x.fillRect(0, 0, 1240, 160);
  x.fillStyle = "#fff"; x.font = "bold 56px sans-serif"; x.fillText("ANANMANAN", 80, 100);
  x.font = "32px sans-serif"; x.fillText("ananmanan.store", 860, 96);
  const write = (text, bold) => { x.fillStyle = "#0a1440"; x.font = (bold ? "bold " : "") + "32px sans-serif"; let row = "";
    for (const ch of String(text)) { if (x.measureText(row + ch).width > 1080) { x.fillText(row, 80, y); y += 46; row = ""; } row += ch; }
    x.fillText(row, 80, y); y += 52; };
  const no = "AN-" + o.id.slice(0, 8).toUpperCase();
  write("ORDER RECEIPT " + no, true);
  write("Date: " + (o.createdAt?.toDate() ?? new Date()).toLocaleDateString("en-GB")); write("Status: " + o.status); y += 30;
  write("Deliver to", true); [o.customer, o.address, o.city, [o.phone, o.phone2].filter(Boolean).join(" / ")].forEach(t => write(t)); y += 30;
  write("Items", true);
  lines(o).forEach(i => write([i.code, i.product, i.color, i.size].filter(Boolean).join(" / ") + " × " + i.qty + " at " + rs(i.sell) + " = " + rs(i.sell * i.qty)));
  y += 30; write("Items total: " + rs(sales(o))); write("Delivery charge: " + rs(o.delivery)); write("TOTAL: " + rs(sales(o) + o.delivery), true); write("Payment: " + payText(o));
  y += 60; write("Thank you for your order.");
  const doc = new window.jspdf.jsPDF({ unit: "mm", format: "a4" });
  doc.addImage(c.toDataURL("image/jpeg", 0.92), "JPEG", 0, 0, 210, 297); doc.save("receipt-" + no + ".pdf");
}
// Cloudinary: create an UNSIGNED upload preset and put its name here. Never put your API secret in this file.
export const CLOUD_NAME = "dk3obl5pk", UPLOAD_PRESET = "reseller_slips";
export async function uploadSlip(file) {
  if (UPLOAD_PRESET.startsWith("YOUR")) throw new Error("Slip upload isn't set up yet.");
  if (!file || !file.type.startsWith("image/") || file.size > 5e6) throw new Error("Choose a photo of the slip, under 5 MB.");
  const body = new FormData(); body.append("file", file); body.append("upload_preset", UPLOAD_PRESET);
  const res = await fetch(`https://api.cloudinary.com/v1_1/${CLOUD_NAME}/image/upload`, { method: "POST", body });
  if (!res.ok) throw new Error("The slip didn't upload. Try again.");
  return (await res.json()).secure_url;
}
export const collect = o => prepaid(o) ? 0 : sales(o) + o.delivery;
export const payText = o => prepaid(o) ? (o.pay === "whatsapp" ? "Slip by WhatsApp: " : "Online payment: ") + ({ pending: "waiting for approval", approved: "approved", rejected: "rejected" }[o.payStatus]) : "Cash on delivery";
export const chatHtml = (list, mine) => [...list].reverse().map(m => `<div class="msg ${m.from === mine ? "mine" : ""}">${esc(m.text)}<small>${m.createdAt?.toDate().toLocaleString() ?? "sending"}</small></div>`).join("") || `<p class="empty">No messages yet.</p>`;
// Your WhatsApp number with country code and no + or 0, for example 94771234567
export const ADMIN_WHATSAPP = "YOUR_WHATSAPP_NUMBER";
export const waSlip = o => ADMIN_WHATSAPP.startsWith("YOUR") ? "" : `https://wa.me/${ADMIN_WHATSAPP}?text=` + encodeURIComponent(`Payment slip for order AN-${o.id.slice(0, 8).toUpperCase()}\nCustomer: ${o.customer}\nAmount: ${rs(sales(o) + o.delivery)}\nI'm attaching the slip.`);
export const prepaid = o => o.pay === "online" || o.pay === "whatsapp";
export const vkey = (c, s) => [c, s].filter(Boolean).join("/") || "all";
export const left = (p, c, s) => p.stock && Object.keys(p.stock).length ? p.stock[vkey(c, s)] ?? 0 : null;
export const stockText = p => Object.entries(p.stock || {}).map(([k, v]) => k === "all" ? v : k + "=" + v).join(", ");
export const weekStart = () => { const d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - (d.getDay() + 6) % 7); return d; };
export const weekDone = list => list.filter(o => o.status === "delivered" && (o.deliveredAt || o.createdAt)?.toDate() >= weekStart()).length;
