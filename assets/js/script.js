"use strict";

/* ---------- Konfiqurasiya ---------- */
const API_URL = "https://api.aladhan.com/v1/calendar";
const LATITUDE = 51.508515;
const LONGITUDE = -0.1254872;
const METHOD = 2;
const PRAYERS = ["Fajr", "Sunrise", "Dhuhr", "Asr", "Maghrib", "Isha"];

/* ---------- Vəziyyət ---------- */
const state = {
  view: "daily",          // "daily" | "monthly"
  date: new Date(),       // seçilmiş gün
  cache: {},              // "2017-4" -> API data massivi
  requestId: 0            // köhnə sorğuların nəticəsini ignor etmək üçün
};

/* ---------- DOM ---------- */
const $ = (id) => document.getElementById(id);
const el = {
  tabDaily: $("tab-daily"), tabMonthly: $("tab-monthly"),
  dateInput: $("date-input"), prev: $("prev"), next: $("next"), today: $("today"),
  status: $("status"),
  dailyView: $("daily-view"), dailyTitle: $("daily-title"), cards: $("cards"),
  monthlyView: $("monthly-view"), monthlyTitle: $("monthly-title"), tableBody: $("table-body")
};

/* ---------- Köməkçi funksiyalar ---------- */
const pad = (n) => String(n).padStart(2, "0");

function toInputValue(d) {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

function fromInputValue(value) {
  const [y, m, d] = value.split("-").map(Number);
  return new Date(y, m - 1, d);
}

// "05:12 (BST)" -> "05:12"
const cleanTime = (t) => t.split(" ")[0];

function formatLong(d) {
  return d.toLocaleDateString("az-AZ", { day: "numeric", month: "long", year: "numeric", weekday: "long" });
}

/* ---------- API ---------- */
async function fetchMonth(year, month) {
  const key = `${year}-${month}`;
  if (state.cache[key]) return state.cache[key];

  const url = `${API_URL}/${year}/${month}?latitude=${LATITUDE}&longitude=${LONGITUDE}&method=${METHOD}`;
  const response = await fetch(url);
  if (!response.ok) throw new Error(`Server xətası: ${response.status}`);

  const json = await response.json();
  if (json.code !== 200 || !Array.isArray(json.data)) throw new Error("API gözlənilməz cavab qaytardı.");

  state.cache[key] = json.data;
  return json.data;
}

/* ---------- Status (loading / error) ---------- */
function showLoading() {
  el.status.hidden = false;
  el.status.className = "status loading";
  el.status.innerHTML = '<div class="spinner"></div><div>Namaz vaxtları yüklənir...</div>';
}

function showError(message) {
  el.status.hidden = false;
  el.status.className = "status error";
  el.status.innerHTML = `<div>${message}</div><button class="btn" id="retry">Yenidən cəhd et</button>`;
  $("retry").addEventListener("click", render);
}

function hideStatus() {
  el.status.hidden = true;
}

/* ---------- Render ---------- */
function renderDaily(monthData) {
  const day = monthData[state.date.getDate() - 1];
  el.dailyTitle.textContent = formatLong(state.date);
  el.cards.innerHTML = PRAYERS.map((name) => `
    <div class="card">
      <div class="name">${name}</div>
      <div class="time">${cleanTime(day.timings[name])}</div>
    </div>`).join("");
}

function renderMonthly(monthData) {
  const title = state.date.toLocaleDateString("az-AZ", { month: "long", year: "numeric" });
  el.monthlyTitle.textContent = `${title} — namaz vaxtları`;

  el.tableBody.innerHTML = monthData.map((day, index) => {
    const date = new Date(state.date.getFullYear(), state.date.getMonth(), index + 1);
    const selected = index + 1 === state.date.getDate() ? "selected" : "";
    const weekday = date.toLocaleDateString("az-AZ", { weekday: "short" });
    const cells = PRAYERS.map((p) => `<td>${cleanTime(day.timings[p])}</td>`).join("");
    return `<tr class="${selected}"><td>${day.date.gregorian.date}</td><td>${weekday}</td>${cells}</tr>`;
  }).join("");
}

function updateViewState() {
  const isDaily = state.view === "daily";
  el.dailyView.hidden = !isDaily;
  el.monthlyView.hidden = isDaily;
  el.tabDaily.classList.toggle("active", isDaily);
  el.tabMonthly.classList.toggle("active", !isDaily);
  el.tabDaily.setAttribute("aria-selected", isDaily);
  el.tabMonthly.setAttribute("aria-selected", !isDaily);
  el.dateInput.value = toInputValue(state.date);
}

async function render() {
  updateViewState();
  const currentRequest = ++state.requestId;
  showLoading();

  try {
    const data = await fetchMonth(state.date.getFullYear(), state.date.getMonth() + 1);
    if (currentRequest !== state.requestId) return; // daha yeni sorğu var

    hideStatus();
    if (state.view === "daily") renderDaily(data);
    else renderMonthly(data);
  } catch (error) {
    if (currentRequest !== state.requestId) return;
    console.error(error);
    showError("Məlumatları yükləmək mümkün olmadı. İnternet bağlantınızı yoxlayın və yenidən cəhd edin.");
  }
}

/* ---------- Hadisələr ---------- */
function shiftDate(direction) {
  const d = new Date(state.date);
  if (state.view === "daily") {
    d.setDate(d.getDate() + direction);
  } else {
    d.setDate(1);
    d.setMonth(d.getMonth() + direction);
  }
  state.date = d;
  render();
}

function setView(view) {
  state.view = view;
  render();
}

el.tabDaily.addEventListener("click", () => setView("daily"));
el.tabMonthly.addEventListener("click", () => setView("monthly"));
el.prev.addEventListener("click", () => shiftDate(-1));
el.next.addEventListener("click", () => shiftDate(1));
el.today.addEventListener("click", () => { state.date = new Date(); render(); });
el.dateInput.addEventListener("change", () => {
  if (!el.dateInput.value) return;
  state.date = fromInputValue(el.dateInput.value);
  render();
});

/* ---------- Başlanğıc ---------- */
render();