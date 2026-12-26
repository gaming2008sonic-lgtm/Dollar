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
  return { earned, pending, paid, due: earned - paid };
}
export const cards = m => [["We owe", m.due], ["Paid out", m.paid], ["Earned", m.earned], ["On the way", m.pending]]
  .map(([l, v]) => `<div class="stat"><span>${l}</span><b>${rs(v)}</b></div>`).join("");
export const table = (heads, rows) => rows.length
  ? `<div class="scroll"><table><tr>${heads.map(h => `<th>${h}</th>`).join("")}</tr>${rows.map(r => `<tr>${r.map((c, i) => `<td data-l="${heads[i]}">${c}</td>`).join("")}</tr>`).join("")}</table></div>`
  : `<p class="empty">Nothing here yet.</p>`;
const ICON = { dash: "M4 20V10M10 20V4M16 20v-7M22 20H2", home: "M3 11 12 3l9 8M5 10v10h14V10", new: "M12 5v14M5 12h14", orders: "M4 7l8-4 8 4v10l-8 4-8-4zM4 7l8 4 8-4M12 11v10",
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
export const bill = o => `<p>${lines(o).map(i => `${label(i)} at ${rs(i.sell)}: ${rs(i.sell * i.qty)}`).join("<br>")}<br>Items total: ${rs(sales(o))}<br>Delivery charge (added): + ${rs(o.delivery)}<br><b>Total to collect: ${rs(sales(o) + o.delivery)}</b></p>`;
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
export const PER_ORDER = 10, PER_REFERRAL = 3;
export const LEVELS = [[0, "Starter"], [50, "Bronze"], [200, "Silver"], [500, "Gold"], [1000, "Diamond"]];
export const level = p => LEVELS.filter(l => p >= l[0]).length - 1;
export const refCode = id => id.slice(0, 6).toUpperCase();
