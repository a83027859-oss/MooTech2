// 1. Бургер-меню и переключатель языка RU / KG
const burgerBtn = document.getElementById("burgerBtn");
const navLinks = document.getElementById("navLinks");
burgerBtn.addEventListener("click", () => navLinks.classList.toggle("open"));

let lang = "ru";
const i18n = {
  ru: {
    nav_sim: "Симулятор доения",
    nav_proc: "Как работает",
    nav_eq: "Оборудование",
    nav_roi: "Калькулятор",
    cta_demo: "Заявка на демо",
    hero_pill: "⚡ Автоматизация молочных ферм 24/7",
    hero_title: "Умное автоматизированное доение коров без ручного труда",
    hero_desc: "Роботизированные доильные боксы, 3D-сканирование вымени, контроль качества молока в реальном времени и датчики здоровья стада в единой системе MooTech.",
    hero_btn1: "▶ Запустить симулятор",
    hero_btn2: "Рассчитать выгоду",
    stat1: "Средний рост надоев",
    stat2: "Затраты на персонал",
    stat3: "Контроль мастита и качества"
  },
  kg: {
    nav_sim: "Саап көрсөткүч",
    nav_proc: "Кантип иштейт",
    nav_eq: "Жабдуулар",
    nav_roi: "Калькулятор",
    cta_demo: "Демо арыз",
    hero_pill: "⚡ Сүт фермаларын автоматташтыруу 24/7",
    hero_title: "Уйларды кол эмгегисиз акылдуу автоматтык саап алуу",
    hero_desc: "Роботизацияланган саап алуу бөлмөлөрү, желинди 3D-сканерлөө, сүттүн сапатын реалдуу убакытта көзөмөлдөө жана малдын ден соолугун башкаруу.",
    hero_btn1: "▶ Симуляторду баштоо",
    hero_btn2: "Пайданы эсептөө",
    stat1: "Саандын орточо өсүшү",
    stat2: "Кызматкер чыгымы",
    stat3: "Мастит жана сапат көзөмөлү"
  }
};

document.getElementById("langToggle").addEventListener("click", () => {
  lang = lang === "ru" ? "kg" : "ru";
  document.querySelectorAll("[data-i18n]").forEach((el) => {
    const key = el.getAttribute("data-i18n");
    if (i18n[lang][key]) el.textContent = i18n[lang][key];
  });
});

// 2. Экспресс-анализ молока в шапке
document.getElementById("quickLabBtn").addEventListener("click", () => {
  const fat = (3.7 + Math.random() * 0.5).toFixed(1);
  const prot = (3.2 + Math.random() * 0.3).toFixed(1);
  const temp = (3.5 + Math.random() * 0.5).toFixed(1);
  const milk = Math.floor(1820 + Math.random() * 140);
  document.getElementById("heroFatVal").textContent = `${fat}% / ${prot}%`;
  document.getElementById("heroTempVal").textContent = `${temp} °C`;
  document.getElementById("heroMilkVal").textContent = `${milk.toLocaleString("ru-RU")} л`;
});

// 3. Симулятор доения
let selectedBay = 1;
let selectedCowName = "№104 — Зорька";
let targetYield = 14.5;
let currentYield = 0;
let progress = 0;
let timer = null;
let paused = false;

const simStageText = document.getElementById("simStageText");
const simDescText = document.getElementById("simDescText");
const simProgress = document.getElementById("simProgress");
const simYield = document.getElementById("simYield");
const simFlow = document.getElementById("simFlow");
const simCond = document.getElementById("simCond");
const simStatus = document.getElementById("simStatus");
const startBtn = document.getElementById("startMilkingBtn");
const pauseBtn = document.getElementById("pauseMilkingBtn");

document.querySelectorAll("#bayTabs .tab-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll("#bayTabs .tab-btn").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    selectedBay = Number(btn.dataset.bay);
    resetSim();
  });
});

document.querySelectorAll("#cowSelector .cow-chip").forEach((chip) => {
  chip.addEventListener("click", () => {
    document.querySelectorAll("#cowSelector .cow-chip").forEach((c) => c.classList.remove("active"));
    chip.classList.add("active");
    selectedCowName = chip.dataset.cow;
    targetYield = parseFloat(chip.dataset.target);
    resetSim();
  });
});

function updateSimUI() {
  simProgress.style.width = `${progress}%`;
  simYield.textContent = `${currentYield.toFixed(1)} л`;

  if (progress === 0 && !paused) {
    simStageText.textContent = `Бокс №${selectedBay} (${selectedCowName}) — Ожидание`;
    simDescText.textContent = "Нажмите «Запустить доение» для старта цикла.";
    simFlow.textContent = "0.0 л/мин";
    simStatus.textContent = "Готов";
  } else if (progress < 20) {
    simStageText.textContent = `Бокс №${selectedBay}: 3D-сканирование и очистка вымени`;
    simDescText.textContent = `Робот определяет координаты сосков у коровы ${selectedCowName}.`;
    simFlow.textContent = "0.6 л/мин";
    simStatus.textContent = "Подготовка";
  } else if (progress < 90) {
    simStageText.textContent = `Бокс №${selectedBay}: Почетвертное доение (${selectedCowName})`;
    simDescText.textContent = "Контроль потока и электропроводности по каждой доле.";
    simFlow.textContent = "2.4 л/мин";
    simStatus.textContent = "Доение";
  } else if (progress < 100) {
    simStageText.textContent = `Бокс №${selectedBay}: Снятие стаканов и спрей-обработка`;
    simDescText.textContent = "Дезинфекция и сохранение данных удоя в журнал.";
    simFlow.textContent = "0.2 л/мин";
    simStatus.textContent = "Завершение";
  } else {
    simStageText.textContent = `Бокс №${selectedBay}: Доение завершено (${currentYield.toFixed(1)} л)`;
    simDescText.textContent = "Корова может покинуть бокс. Данные переданы в учёт.";
    simFlow.textContent = "0.0 л/мин";
    simStatus.textContent = "Завершено";
  }
}

function startSim() {
  if (timer) clearInterval(timer);
  paused = false;
  startBtn.disabled = true;
  pauseBtn.disabled = false;
  if (progress >= 100) {
    progress = 0;
    currentYield = 0;
  }
  timer = setInterval(() => {
    progress = Math.min(100, progress + 5);
    currentYield = Math.min(targetYield, (targetYield * progress) / 100);
    updateSimUI();
    if (progress >= 100) {
      clearInterval(timer);
      timer = null;
      startBtn.disabled = false;
      pauseBtn.disabled = true;
    }
  }, 350);
}

function pauseSim() {
  if (timer) {
    clearInterval(timer);
    timer = null;
  }
  paused = true;
  startBtn.disabled = false;
  pauseBtn.disabled = true;
  simStatus.textContent = "Пауза";
}

function resetSim() {
  if (timer) {
    clearInterval(timer);
    timer = null;
  }
  paused = false;
  progress = 0;
  currentYield = 0;
  startBtn.disabled = false;
  pauseBtn.disabled = true;
  simCond.textContent = selectedCowName.includes("309") ? "6.2 мСм/см" : "5.1 мСм/см";
  updateSimUI();
}

startBtn.addEventListener("click", startSim);
pauseBtn.addEventListener("click", pauseSim);
document.getElementById("resetSimBtn").addEventListener("click", resetSim);

document.getElementById("washBtn").addEventListener("click", () => {
  if (timer) clearInterval(timer);
  paused = false;
  progress = 0;
  currentYield = 0;
  startBtn.disabled = false;
  pauseBtn.disabled = true;
  simProgress.style.width = "100%";
  simStageText.textContent = `Бокс №${selectedBay}: Запущена промывка CIP`;
  simDescText.textContent = "Горячая промывка молочных линий и стаканов выполнена.";
  simFlow.textContent = "0.0 л/мин";
  simStatus.textContent = "CIP ОК";
});

// Кнопки «Принять» в уведомлениях
document.getElementById("alertsList").addEventListener("click", (e) => {
  if (e.target.classList.contains("ack-btn")) {
    const item = e.target.closest(".alert-item");
    item.remove();
    if (!document.querySelector("#alertsList .alert-item")) {
      document.getElementById("alertsList").innerHTML =
        '<div style="color: var(--muted); font-size: 0.9rem;">Все текущие уведомления обработаны.</div>';
    }
  }
});

// 4. Этапы технологии
const stepDetails = [
  "<strong>Шаг 1 — Распознавание и вход:</strong> при входе в бокс считывается RFID-бирка или ошейник, система сверяет интервал последнего доения и дозирует корм для спокойного входа.",
  "<strong>Шаг 2 — 3D-сканирование и мойка:</strong> лазерная камера строит карту вымени, манипулятор подключает щетки или стаканы для предварительной очистки и стимуляции.",
  "<strong>Шаг 3 — Почетвертное доение:</strong> каждая четверть вымени контролируется отдельно; при снижении потока стакан снимается мягким вакуумом без передерживания.",
  "<strong>Шаг 4 — Анализ и обработка:</strong> фиксируются надой, проводимость и температура, проводится обработка сосков и формируется отчёт в системе."
];

document.querySelectorAll("#stepsGrid .step-card").forEach((card) => {
  card.addEventListener("click", () => {
    document.querySelectorAll("#stepsGrid .step-card").forEach((c) => c.classList.remove("active"));
    card.classList.add("active");
    const idx = Number(card.dataset.step);
    document.getElementById("stepDetailBox").innerHTML = stepDetails[idx];
  });
});

// 5. Конструктор комплекта
const bundle = {};
const bundleItemsEl = document.getElementById("bundleItems");
const bundleTotalEl = document.getElementById("bundleTotal");

function renderBundle() {
  const keys = Object.keys(bundle);
  if (keys.length === 0) {
    bundleItemsEl.innerHTML = '<p style="color: var(--muted); font-size: 0.9rem;">Комплект пока пуст. Выберите оборудование слева.</p>';
    bundleTotalEl.textContent = "$0";
    return;
  }

  let total = 0;
  bundleItemsEl.innerHTML = keys
    .map((id) => {
      const item = bundle[id];
      total += item.price * item.qty;
      return `
        <div class="bundle-item">
          <div>
            <strong>${item.name}</strong><br />
            <small style="color: var(--muted);">$${item.price.toLocaleString("en-US")} × ${item.qty}</small>
          </div>
          <div class="qty-box">
            <button class="qty-btn" data-op="dec" data-id="${id}" type="button">−</button>
            <span>${item.qty}</span>
            <button class="qty-btn" data-op="inc" data-id="${id}" type="button">+</button>
          </div>
        </div>
      `;
    })
    .join("");

  bundleTotalEl.textContent = `$${total.toLocaleString("en-US")}`;
}

document.querySelectorAll(".add-prod-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    const { id, name, price } = btn.dataset;
    if (!bundle[id]) {
      bundle[id] = { name, price: Number(price), qty: 1 };
    } else {
      bundle[id].qty += 1;
    }
    renderBundle();
  });
});

bundleItemsEl.addEventListener("click", (e) => {
  const btn = e.target.closest(".qty-btn");
  if (!btn) return;
  const { id, op } = btn.dataset;
  if (!bundle[id]) return;
  if (op === "inc") bundle[id].qty += 1;
  if (op === "dec") {
    bundle[id].qty -= 1;
    if (bundle[id].qty <= 0) delete bundle[id];
  }
  renderBundle();
});

// 6. Калькулятор ROI
const cowsRange = document.getElementById("cowsRange");
const yieldRange = document.getElementById("yieldRange");
const priceRange = document.getElementById("priceRange");

function calcROI() {
  const cows = Number(cowsRange.value);
  const dailyYield = Number(yieldRange.value);
  const price = Number(priceRange.value);

  document.getElementById("cowsVal").textContent = `${cows} гол.`;
  document.getElementById("yieldRangeVal").textContent = `${dailyYield} л`;
  document.getElementById("priceRangeVal").textContent = `$${price.toFixed(2)}`;

  const extraLitersYear = cows * dailyYield * 0.15 * 365;
  const extraRevenueYear = Math.round(extraLitersYear * price);
  const robotsNeeded = Math.max(1, Math.ceil(cows / 65));
  const estInvestment = robotsNeeded * 48000 + cows * 85;
  const paybackYears = (estInvestment / Math.max(1, extraRevenueYear)).toFixed(1);

  document.getElementById("roiYearly").textContent = `$${extraRevenueYear.toLocaleString("en-US")}`;
  document.getElementById("roiPayback").textContent = `${paybackYears} лет`;
}

[cowsRange, yieldRange, priceRange].forEach((input) => input.addEventListener("input", calcROI));
calcROI();

// 7. FAQ аккордеон
document.querySelectorAll("#faqList .faq-q").forEach((qBtn) => {
  qBtn.addEventListener("click", () => {
    const item = qBtn.closest(".faq-item");
    item.classList.toggle("open");
    const sign = qBtn.lastElementChild;
    sign.textContent = item.classList.contains("open") ? "−" : "+";
  });
});

// 8. Модальное окно заявки
const modalBackdrop = document.getElementById("modalBackdrop");
const clientNote = document.getElementById("clientNote");
const formSuccess = document.getElementById("formSuccess");
const demoForm = document.getElementById("demoForm");

function openModal(presetText = "") {
  if (presetText) clientNote.value = presetText;
  formSuccess.style.display = "none";
  demoForm.reset();
  if (presetText) clientNote.value = presetText;
  modalBackdrop.classList.add("open");
}

document.getElementById("openModalBtn").addEventListener("click", () => openModal());
document.getElementById("closeModalBtn").addEventListener("click", () => modalBackdrop.classList.remove("open"));
modalBackdrop.addEventListener("click", (e) => {
  if (e.target === modalBackdrop) modalBackdrop.classList.remove("open");
});

document.getElementById("orderBundleBtn").addEventListener("click", () => {
  const list = Object.values(bundle)
    .map((i) => `${i.name} (${i.qty} шт.)`)
    .join(", ");
  openModal(list ? `Комплект: ${list}. Итого: ${bundleTotalEl.textContent}` : "Запрос на подбор комплекта");
});

document.getElementById("sendRoiBtn").addEventListener("click", () => {
  const text = `Расчёт ROI: ${cowsRange.value} коров, ${yieldRange.value} л/день, цена $${Number(priceRange.value).toFixed(2)}. Доп. доход/год: ${document.getElementById("roiYearly").textContent}`;
  openModal(text);
});

demoForm.addEventListener("submit", (e) => {
  e.preventDefault();
  formSuccess.style.display = "block";
});
