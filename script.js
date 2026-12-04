// Weekly Habit Tracker & Kaji Ulang Tracker — Prosus Inten
// Semua data tersimpan lokal di browser (localStorage). Tanpa server, tanpa akun.

const KEY = "prosus-inten-habit-tracker-v1";
const DAYS = ["sun","mon","tue","wed","thu","fri","sat"];
const DURATIONS = [0.5, 1, 1.5, 2, 2.5, 3, 3.5];
const EMOJIS = [
  { v: "", label: "—" },
  { v: "😡", label: "😡 Kurang puas" },
  { v: "🙁", label: "🙁 Tidak puas" },
  { v: "😐", label: "😐 Biasa saja" },
  { v: "🙂", label: "🙂 Puas" },
  { v: "🤩", label: "🤩 Sangat puas" },
];

const defaultState = () => ({
  habitMonth: "", habitWeek: "",
  habits: Array.from({ length: 10 }, () => ({ time: "", name: "", checks: Array(7).fill(false) })),
  kajiNama: "", kajiBulan: "", // format YYYY-MM
  // kaji[dayIndex] = { subject, marks: { "0.5": "" | "ok" | "no", ... }, emoji }
  kaji: {},
});

let state = load();

function load() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return defaultState();
    return { ...defaultState(), ...JSON.parse(raw) };
  } catch { return defaultState(); }
}
function save() {
  localStorage.setItem(KEY, JSON.stringify(state));
  renderStats();
}
function daysInMonth(ym) {
  if (!ym) return 31; // sesuai lembar asli (maks. 31 hari); default tampil 31 baris
  const [y, m] = ym.split("-").map(Number);
  return new Date(y, m, 0).getDate();
}

/* ---------- Tabs ---------- */
document.querySelectorAll(".tab").forEach(btn => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".tab").forEach(b => b.classList.toggle("active", b === btn));
    document.querySelectorAll(".sheet").forEach(s => s.classList.toggle("active", s.id === "tab-" + btn.dataset.tab));
  });
});

/* ---------- Habit Tracker ---------- */
const habitBody = document.getElementById("habitBody");
const habitMonthEl = document.getElementById("habitMonth");
const habitWeekEl = document.getElementById("habitWeek");
habitMonthEl.value = state.habitMonth;
habitWeekEl.value = state.habitWeek;
habitMonthEl.addEventListener("input", e => { state.habitMonth = e.target.value; save(); });
habitWeekEl.addEventListener("input", e => { state.habitWeek = e.target.value; save(); });

function renderHabits() {
  habitBody.innerHTML = "";
  state.habits.forEach((h, i) => {
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td><input type="time" value="${h.time}" aria-label="Waktu habit ${i + 1}"></td>
      <td><input type="text" placeholder="Tulis habit…" value="${escapeHtml(h.name)}"></td>
      ${DAYS.map((d, di) => `<td><button class="check ${h.checks[di] ? "done" : ""}" aria-label="${d}">${h.checks[di] ? "✓" : ""}</button></td>`).join("")}
      <td class="no-print"><button class="del" title="Hapus baris">✕</button></td>`;
    const [timeEl, nameEl] = tr.querySelectorAll("input");
    timeEl.addEventListener("input", e => { state.habits[i].time = e.target.value; save(); });
    nameEl.addEventListener("input", e => { state.habits[i].name = e.target.value; save(); });
    tr.querySelectorAll(".check").forEach((btn, di) => btn.addEventListener("click", () => {
      state.habits[i].checks[di] = !state.habits[i].checks[di]; save(); renderHabits();
    }));
    tr.querySelector(".del").addEventListener("click", () => { state.habits.splice(i, 1); save(); renderHabits(); });
    habitBody.appendChild(tr);
  });
  renderStats();
}
document.getElementById("btnAddHabit").addEventListener("click", () => {
  state.habits.push({ time: "", name: "", checks: Array(7).fill(false) }); save(); renderHabits();
});

/* ---------- Kaji Ulang Tracker ---------- */
const kajiBody = document.getElementById("kajiBody");
const kajiNamaEl = document.getElementById("kajiNama");
const kajiBulanEl = document.getElementById("kajiBulan");
kajiNamaEl.value = state.kajiNama;
kajiBulanEl.value = state.kajiBulan;
kajiNamaEl.addEventListener("input", e => { state.kajiNama = e.target.value; save(); });
kajiBulanEl.addEventListener("change", e => { state.kajiBulan = e.target.value; save(); renderKaji(); });

function kajiRow(day) {
  if (!state.kaji[day]) state.kaji[day] = { subject: "", marks: {}, emoji: "" };
  return state.kaji[day];
}
function renderKaji() {
  kajiBody.innerHTML = "";
  const total = daysInMonth(state.kajiBulan);
  for (let day = 1; day <= total; day++) {
    const row = kajiRow(day);
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td class="date">${day}</td>
      <td><input type="text" placeholder="Mata pelajaran" value="${escapeHtml(row.subject)}"></td>
      ${DURATIONS.map(d => {
        const key = String(d).replace(".", ","); // tampilkan 0,5 seperti lembar asli
        const mark = row.marks[d] || "";
        return `<td class="duration ${mark}" data-d="${d}">${mark === "ok" ? "✓" : mark === "no" ? "✕" : ""}</td>`;
      }).join("")}
      <td><select class="emoji">${EMOJIS.map(e => `<option value="${e.v}" ${row.emoji === e.v ? "selected" : ""}>${e.label}</option>`).join("")}</select></td>`;
    tr.querySelector("input").addEventListener("input", e => { kajiRow(day).subject = e.target.value; save(); });
    tr.querySelectorAll(".duration").forEach(cell => cell.addEventListener("click", () => {
      const d = cell.dataset.d, r = kajiRow(day);
      r.marks[d] = r.marks[d] === "" || !r.marks[d] ? "ok" : r.marks[d] === "ok" ? "no" : "";
      if (!r.marks[d]) delete r.marks[d];
      save(); renderKaji();
    }));
    tr.querySelector("select").addEventListener("change", e => { kajiRow(day).emoji = e.target.value; save(); });
    kajiBody.appendChild(tr);
  }
  renderStats();
}

/* ---------- Statistik ---------- */
function renderStats() {
  const totalChecks = state.habits.reduce((a, h) => a + h.checks.filter(Boolean).length, 0);
  const maxChecks = state.habits.length * 7;
  const pct = maxChecks ? Math.round(totalChecks / maxChecks * 100) : 0;
  document.getElementById("habitStats").innerHTML = `
    <div class="stat">Habit terisi<br><b>${state.habits.filter(h => h.name.trim()).length} / ${state.habits.length}</b></div>
    <div class="stat">Centang minggu ini<br><b>${totalChecks} / ${maxChecks} (${pct}%)</b><div class="progress"><i style="width:${pct}%"></i></div></div>`;

  let sesi = 0, jam = 0;
  Object.values(state.kaji).forEach(r => {
    const ds = Object.keys(r.marks || {});
    if (ds.length) { sesi++; jam += Math.max(...ds.map(Number)); }
  });
  document.getElementById("kajiStats").innerHTML = `
    <div class="stat">Hari belajar<br><b>${sesi} hari</b></div>
    <div class="stat">Total jam kaji ulang (durasi terpanjang per hari)<br><b>${jam.toLocaleString("id-ID")} jam</b></div>`;
}

/* ---------- Export / Import / Reset / Print ---------- */
document.getElementById("btnPrint").addEventListener("click", () => window.print());
document.getElementById("btnExport").addEventListener("click", () => {
  const blob = new Blob([JSON.stringify(state, null, 2)], { type: "application/json" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = "habit-tracker-backup.json";
  a.click(); URL.revokeObjectURL(a.href);
});
document.getElementById("fileImport").addEventListener("change", e => {
  const file = e.target.files[0]; if (!file) return;
  file.text().then(text => {
    try {
      state = { ...defaultState(), ...JSON.parse(text) };
      habitMonthEl.value = state.habitMonth; habitWeekEl.value = state.habitWeek;
      kajiNamaEl.value = state.kajiNama; kajiBulanEl.value = state.kajiBulan;
      save(); renderHabits(); renderKaji(); alert("Data berhasil diimpor.");
    } catch { alert("File tidak valid."); }
  });
});
document.getElementById("btnReset").addEventListener("click", () => {
  if (!confirm("Hapus semua isian dan mulai dari awal?")) return;
  state = defaultState(); save();
  habitMonthEl.value = ""; habitWeekEl.value = ""; kajiNamaEl.value = ""; kajiBulanEl.value = "";
  renderHabits(); renderKaji();
});

function escapeHtml(s) {
  return String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

renderHabits();
renderKaji();
