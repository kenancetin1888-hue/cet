const STORAGE_KEY = "dis-fircalama-state-v1";

const morningBtn = document.getElementById("morningBtn");
const eveningBtn = document.getElementById("eveningBtn");
const skipTimeBtn = document.getElementById("skipTimeBtn");
const tooth = document.getElementById("tooth");
const cavity = document.getElementById("cavity");
const sparkle = document.getElementById("sparkle");
const healthText = document.getElementById("healthText");
const statusText = document.getElementById("statusText");

const initialState = {
  health: 100,
  lastBrushMorning: null,
  lastBrushEvening: null,
  lastCheckTime: Date.now(),
};

let state = loadState();

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...initialState };
    const parsed = JSON.parse(raw);
    return { ...initialState, ...parsed };
  } catch (_) {
    return { ...initialState };
  }
}

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function reduceHealthByTime(now = Date.now()) {
  const hoursPassed = (now - state.lastCheckTime) / (1000 * 60 * 60);
  if (hoursPassed > 0) {
    state.health -= Math.floor(hoursPassed * 4);
    state.health = clamp(state.health, 20, 100);
  }
  state.lastCheckTime = now;
}

function brushTeeth(period) {
  reduceHealthByTime();
  state.health = clamp(state.health + 25, 20, 100);
  if (period === "morning") state.lastBrushMorning = Date.now();
  if (period === "evening") state.lastBrushEvening = Date.now();
  saveState();
  render(true);
}

function clamp(value, min, max) {
  return Math.min(Math.max(value, min), max);
}

function getStatusMessage() {
  if (state.health >= 80) return "Durum iyi. Boyle devam et.";
  if (state.health >= 55) return "Biraz sari gorunum basladi. Bugun fircala.";
  return "Dis ciddi sari. Curuk riski artti, hemen fircala.";
}

function render(withSparkle = false) {
  reduceHealthByTime();

  const isBad = state.health < 70;
  const showCavity = state.health < 50;

  tooth.classList.toggle("bad", isBad);
  tooth.classList.toggle("good", !isBad);
  cavity.classList.toggle("show", showCavity);

  if (withSparkle) {
    sparkle.classList.add("show");
    setTimeout(() => sparkle.classList.remove("show"), 1700);
  }

  healthText.textContent = `Dis sagligi: %${state.health}`;
  statusText.textContent = getStatusMessage();
  saveState();
}

morningBtn.addEventListener("click", () => brushTeeth("morning"));
eveningBtn.addEventListener("click", () => brushTeeth("evening"));

skipTimeBtn.addEventListener("click", () => {
  // Demo amacli: zaman gecmis gibi yapar.
  state.lastCheckTime -= 1000 * 60 * 60 * 12;
  render(false);
});

render(false);
setInterval(() => render(false), 60 * 1000);
